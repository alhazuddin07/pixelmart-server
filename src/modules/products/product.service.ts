
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type {
  IProduct,
  IApprovedProductsQuery,
} from "./product.interface.js";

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
export const getApprovedProducts = async (
  query: IApprovedProductsQuery
) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    rating,
    fileType,
    sort = "newest",
    page = 1,
    limit = 12,
  } = query;

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const matchStage: Record<string, unknown> = {
    status: "approved",
  };

  // Search by name, descriptions and tags
  if (search?.trim()) {
    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    matchStage.$or = [
      { name: searchRegex },
      { shortDescription: searchRegex },
      { fullDescription: searchRegex },
      { tags: searchRegex },
    ];
  }

  // Category filter
  if (category && ObjectId.isValid(category)) {
    matchStage.categoryId = new ObjectId(category);
  }

  // File type filter
  if (fileType?.trim()) {
    matchStage.fileType = fileType.trim();
  }

  const pipeline: any[] = [
    {
      $match: matchStage,
    },

    // Get Category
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

    // Get Seller
    {
      $lookup: {
        from: "user",
        let: {
          sellerObjectId: {
            $convert: {
              input: "$sellerId",
              to: "objectId",
              onError: null,
              onNull: null,
            },
          },
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$sellerObjectId"],
              },
            },
          },
          {
            $project: {
              name: 1,
              image: 1,
            },
          },
        ],
        as: "seller",
      },
    },
    {
      $unwind: {
        path: "$seller",
        preserveNullAndEmptyArrays: true,
      },
    },

    // Calculate Effective Price
    {
      $addFields: {
        effectivePrice: {
          $ifNull: ["$discountPrice", "$regularPrice"],
        },
      },
    },

    // Price Filter
    ...(minPrice !== undefined || maxPrice !== undefined
      ? [
        {
          $match: {
            effectivePrice: {
              ...(minPrice !== undefined
                ? { $gte: minPrice }
                : {}),
              ...(maxPrice !== undefined
                ? { $lte: maxPrice }
                : {}),
            },
          },
        },
      ]
      : []),

    // Get Published Reviews
    {
      $lookup: {
        from: "reviews",
        let: {
          productId: "$_id",
        },
        pipeline: [
          {
            $match: {
              status: "published",
              $expr: {
                $eq: ["$productId", "$$productId"],
              },
            },
          },
          {
            $group: {
              _id: null,
              averageRating: {
                $avg: "$rating",
              },
              reviewCount: {
                $sum: 1,
              },
            },
          },
        ],
        as: "reviewData",
      },
    },

    // Add Average Rating and Review Count
    {
      $addFields: {
        averageRating: {
          $ifNull: [
            {
              $arrayElemAt: [
                "$reviewData.averageRating",
                0,
              ],
            },
            null,
          ],
        },
        reviewCount: {
          $ifNull: [
            {
              $arrayElemAt: [
                "$reviewData.reviewCount",
                0,
              ],
            },
            0,
          ],
        },
      },
    },

    // Rating Filter
    ...(rating !== undefined
      ? [
        {
          $match: {
            averageRating: {
              $gte: rating,
            },
          },
        },
      ]
      : []),

    // Sorting
    {
      $sort:
        sort === "price-low"
          ? { effectivePrice: 1, createdAt: -1 }
          : sort === "price-high"
            ? { effectivePrice: -1, createdAt: -1 }
            : sort === "rating"
              ? { averageRating: -1, createdAt: -1 }
              : { createdAt: -1 },
    },

    // Pagination
    {
      $facet: {
        products: [
          {
            $skip: skip,
          },
          {
            $limit: safeLimit,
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
              effectivePrice: 1,
              tags: 1,
              fileType: 1,
              fileSize: 1,
              sellerId: 1,
              seller: 1,
              averageRating: 1,
              reviewCount: 1,
              createdAt: 1,
              category: {
                _id: "$category._id",
                name: "$category.name",
                slug: "$category.slug",
              },
            },
          },
        ],
        totalCount: [
          {
            $count: "count",
          },
        ],
      },
    },
  ];

  const [result] = await getProductCollection()
    .aggregate(pipeline)
    .toArray();

  const totalProducts = result?.totalCount[0]?.count ?? 0;

  return {
    products: result?.products ?? [],
    pagination: {
      currentPage: safePage,
      limit: safeLimit,
      totalProducts,
      totalPages: Math.ceil(totalProducts / safeLimit),
    },
  };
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

