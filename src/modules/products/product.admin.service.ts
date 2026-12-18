
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IProduct } from "./product.interface.js";

const getProductCollection = () => {
  return getDB().collection<IProduct>("products");
};

// Get All Products (Admin)
export const getAllProducts = async () => {
  return getProductCollection()
    .find()
    .sort({ createdAt: -1 })
    .toArray();
};

// Get Pending Products
export const getPendingProducts = async () => {
  return getProductCollection()
    .find({ status: "pending" })
    .sort({ createdAt: -1 })
    .toArray();
};

// Approve Product
export const approveProduct = async (productId: string) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  return getProductCollection().findOneAndUpdate(
    {
      _id: new ObjectId(productId),
      status: "pending",
    },
    {
      $set: {
        status: "approved",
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

// Reject Product
export const rejectProduct = async (
  productId: string,
  reason: string
) => {
  if (!ObjectId.isValid(productId)) {
    return null;
  }

  return getProductCollection().findOneAndUpdate(
    {
      _id: new ObjectId(productId),
      status: "pending",
    },
    {
      $set: {
        status: "rejected",
        rejectionReason: reason,
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    }
  );
};
