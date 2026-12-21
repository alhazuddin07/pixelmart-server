
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IReview } from "./review.interface.js";

const REVIEWS_COLLECTION = "reviews";
const PRODUCTS_COLLECTION = "products";
const ORDERS_COLLECTION = "orders";

// Create a review
export const createReview = async (
  reviewData: Omit<IReview, "_id" | "sellerId" | "status" | "createdAt" | "updatedAt">
) => {
  const db = getDB();

  const product = await db.collection(PRODUCTS_COLLECTION).findOne({
    _id: reviewData.productId,
    status: "approved",
  });

  if (!product) {
    throw new Error("Product not found or unavailable.");
  }

  if (product.sellerId === reviewData.buyerId) {
    throw new Error("You cannot review your own product.");
  }

  // Verify successful purchase
  const paidOrder = await db.collection(ORDERS_COLLECTION).findOne({
    buyerId: reviewData.buyerId,
    paymentStatus: "paid",
    items: {
      $elemMatch: {
        productId: reviewData.productId,
      },
    },
  });

  if (!paidOrder) {
    throw new Error("You must purchase this product before reviewing it.");
  }

  // Prevent duplicate reviews
  const existingReview = await db.collection(REVIEWS_COLLECTION).findOne({
    productId: reviewData.productId,
    buyerId: reviewData.buyerId,
  });

  if (existingReview) {
    throw new Error("You have already reviewed this product.");
  }

  const newReview: IReview = {
    ...reviewData,
    sellerId: product.sellerId,
    status: "published",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.collection(REVIEWS_COLLECTION).insertOne(newReview);

  return {
    ...newReview,
    _id: result.insertedId,
  };
};

// Get reviews of a product
export const getProductReviews = async (productId: string) => {
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  const db = getDB();

  return db.collection(REVIEWS_COLLECTION)
    .find({
      productId: new ObjectId(productId),
      status: "published",
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// Get buyer's own reviews
export const getBuyerReviews = async (buyerId: string) => {
  const db = getDB();

  return db.collection(REVIEWS_COLLECTION)
    .find({ buyerId })
    .sort({ createdAt: -1 })
    .toArray();
};

// Update own review
export const updateReview = async (
  reviewId: string,
  buyerId: string,
  rating: number,
  comment: string
) => {
  if (!ObjectId.isValid(reviewId)) {
    throw new Error("Invalid review ID.");
  }

  const db = getDB();

  const result = await db.collection(REVIEWS_COLLECTION).findOneAndUpdate(
    {
      _id: new ObjectId(reviewId),
      buyerId,
      status: "published",
    },
    {
      $set: {
        rating,
        comment,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return result;
};

// Delete own review
export const deleteReview = async (
  reviewId: string,
  buyerId: string
) => {
  if (!ObjectId.isValid(reviewId)) {
    throw new Error("Invalid review ID.");
  }

  const db = getDB();

  const result = await db.collection(REVIEWS_COLLECTION).deleteOne({
    _id: new ObjectId(reviewId),
    buyerId,
  });

  return result.deletedCount > 0;
};


export const getSellerReviews = async (
  sellerId: string,
  productId?: string,
  rating?: number
) => {
  const db = getDB();

  const filter: Record<string, unknown> = {
    sellerId,
    status: "published",
  };

  if (productId) {
    if (!ObjectId.isValid(productId)) {
      throw new Error("Invalid product ID.");
    }

    filter.productId = new ObjectId(productId);
  }

  if (rating !== undefined) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5.");
    }

    filter.rating = rating;
  }

  return db.collection(REVIEWS_COLLECTION)
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
};


// Get latest published reviews for homepage
export const getFeaturedReviews = async () => {
  const db = getDB();

  return db
    .collection(REVIEWS_COLLECTION)
    .find(
      { status: "published" },
      {
        projection: {
          buyerEmail: 0,
          buyerId: 0,
          sellerId: 0,
        },
      }
    )
    .sort({ createdAt: -1 })
    .limit(6)
    .toArray();
};
