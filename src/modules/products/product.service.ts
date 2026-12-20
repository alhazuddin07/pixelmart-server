
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IProduct } from "./product.interface.js";

const COLLECTION_NAME = "products";

const getProductCollection = () => {
  return getDB().collection<IProduct>(COLLECTION_NAME);
};

// Create Product
export const createProduct = async (
  productData: IProduct
) => {
  const now = new Date();

  const product: IProduct = {
    ...productData,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  const result = await getProductCollection().insertOne(product);

  return {
    ...product,
    _id: result.insertedId,
  };
};

// Get Seller Products
export const getSellerProducts = async (sellerId: string) => {
  return getProductCollection()
    .aggregate([
      // Only logged-in seller's products
      {
        $match: {
          sellerId,
        },
      },

      // Newest products first
      {
        $sort: {
          createdAt: -1,
        },
      },

      // Get Category Information
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },

      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Calculate Successful Sales
      {
        $lookup: {
          from: "orders",
          let: {
            productId: "$_id",
            sellerId: "$sellerId",
          },
          pipeline: [
            {
              $match: {
                paymentStatus: "paid",
              },
            },
            {
              $unwind: "$items",
            },
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ["$items.productId", "$$productId"],
                    },
                    {
                      $eq: ["$items.sellerId", "$$sellerId"],
                    },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                totalSales: {
                  $sum: "$items.quantity",
                },
              },
            },
          ],
          as: "salesData",
        },
      },

      // Final Response
      {
        $project: {
          name: 1,
          categoryId: 1,
          category: {
            $ifNull: ["$category.name", "Unknown Category"],
          },
          shortDescription: 1,
          thumbnailImage: 1,
          regularPrice: 1,
          discountPrice: 1,
          status: 1,
          rejectionReason: 1,
          createdAt: 1,
          updatedAt: 1,
          fileType: 1,

          sales: {
            $ifNull: [
              {
                $arrayElemAt: ["$salesData.totalSales", 0],
              },
              0,
            ],
          },

        },
      },
    ])
    .toArray();
};

// Get Single Seller Product
export const getSellerProductById = async (
  productId: string,
  sellerId: string
) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  return getProductCollection().findOne({
    _id: new ObjectId(productId),
    sellerId,
  });
};


// Update Seller Product
export const updateSellerProduct = async (
  productId: string,
  sellerId: string,
  updateData: Partial<IProduct> & {
    discountPrice?: number | null;
  }
) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  const allowedFields: (keyof IProduct)[] = [
    "name",
    "categoryId",
    "shortDescription",
    "fullDescription",
    "thumbnailImage",
    "previewImages",
    "regularPrice",
    "discountPrice",
    "tags",
    "fileType",
    "fileSize",
    "digitalFile",
  ];

  const allowedUpdates: Partial<IProduct> = {};
  const unsetFields: Record<string, ""> = {};

  for (const field of allowedFields) {
    if (field === "discountPrice" && updateData.discountPrice === null) {
      unsetFields.discountPrice = "";
      continue;
    }

    if (updateData[field] !== undefined) {
      Object.assign(allowedUpdates, {
        [field]: updateData[field],
      });
    }
  }

  const updateQuery: {
    $set: Record<string, unknown>;
    $unset?: Record<string, "">;
  } = {
    $set: {
      ...allowedUpdates,
      status: "pending",
      updatedAt: new Date(),
    },
  };

  if (Object.keys(unsetFields).length > 0) {
    updateQuery.$unset = unsetFields;
  }

  // Always remove previous rejection reason
  updateQuery.$unset = {
    ...updateQuery.$unset,
    rejectionReason: "",
  };

  return getProductCollection().findOneAndUpdate(
    {
      _id: new ObjectId(productId),
      sellerId,
    },
    updateQuery,
    {
      returnDocument: "after",
    }
  );
};


// Delete Seller Product
export const deleteSellerProduct = async (
  productId: string,
  sellerId: string
) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  return getProductCollection().deleteOne({
    _id: new ObjectId(productId),
    sellerId,
    status: {
      $in: ["pending", "rejected"],
    },
  });
};


// Get All Approved Products (Public)
export const getApprovedProducts = async () => {
  return getProductCollection()
    .aggregate([
      {
        $match: {
          status: "approved",
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          name: 1,
          shortDescription: 1,
          fullDescription: 1,
          thumbnailImage: 1,
          previewImages: 1,
          regularPrice: 1,
          discountPrice: 1,
          tags: 1,
          fileType: 1,
          fileSize: 1,
          sellerId: 1,
          createdAt: 1,
          category: {
            _id: "$category._id",
            name: "$category.name",
            slug: "$category.slug",
          },
        },
      },
    ])
    .toArray();
};


// Get Trending Products (Public)
export const getTrendingProducts = async () => {
  return getProductCollection()
    .aggregate([
      {
        $match: {
          status: "approved",
        },
      },
      {
        $lookup: {
          from: "orders",
          let: {
            productId: "$_id",
            sellerId: "$sellerId",
          },
          pipeline: [
            {
              $match: {
                paymentStatus: "paid",
              },
            },
            {
              $unwind: "$items",
            },
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ["$items.productId", "$$productId"],
                    },
                    {
                      $eq: ["$items.sellerId", "$$sellerId"],
                    },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                totalSales: {
                  $sum: "$items.quantity",
                },
              },
            },
          ],
          as: "salesData",
        },
      },
      {
        $addFields: {
          sales: {
            $ifNull: [
              {
                $arrayElemAt: ["$salesData.totalSales", 0],
              },
              0,
            ],
          },
        },
      },
      {
        $match: {
          sales: { $gt: 0 },
        },
      },
      {
        $sort: {
          sales: -1,
          createdAt: -1,
        },
      },
      {
        $limit: 4,
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          name: 1,
          shortDescription: 1,
          thumbnailImage: 1,
          regularPrice: 1,
          discountPrice: 1,
          fileType: 1,
          sellerId: 1,
          sales: 1,
          category: {
            _id: "$category._id",
            name: "$category.name",
            slug: "$category.slug",
          },
        },
      },
    ])
    .toArray();
};


// Get Single Approved Product (Public)
export const getApprovedProductById = async (
  productId: string
) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  const products = await getProductCollection()
    .aggregate([
      {
        $match: {
          _id: new ObjectId(productId),
          status: "approved",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          name: 1,
          shortDescription: 1,
          fullDescription: 1,
          thumbnailImage: 1,
          previewImages: 1,
          regularPrice: 1,
          discountPrice: 1,
          tags: 1,
          fileType: 1,
          fileSize: 1,
          sellerId: 1,
          createdAt: 1,
          category: {
            _id: "$category._id",
            name: "$category.name",
            slug: "$category.slug",
          },
        },
      },
    ])
    .toArray();

  return products[0] ?? null;
};

