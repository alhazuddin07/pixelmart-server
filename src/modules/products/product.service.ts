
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
export const getSellerProducts = async (
  sellerId: string
) => {
  return getProductCollection()
    .find({ sellerId })
    .sort({ createdAt: -1 })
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
  updateData: Partial<IProduct>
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

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      Object.assign(allowedUpdates, {
        [field]: updateData[field],
      });
    }
  }

  return getProductCollection().findOneAndUpdate(
    {
      _id: new ObjectId(productId),
      sellerId,
    },
    {
      $set: {
        ...allowedUpdates,
        status: "pending",
        updatedAt: new Date(),
      },
      $unset: {
        rejectionReason: "",
      },
    },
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
