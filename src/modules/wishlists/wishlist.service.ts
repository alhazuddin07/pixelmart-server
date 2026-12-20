
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IWishlist } from "./wishlist.interface.js";

const getWishlistCollection = () => {
  return getDB().collection<IWishlist>("wishlists");
};

// Add product to wishlist
export const addToWishlist = async (
  buyerId: string,
  productId: string,
) => {
  const collection = getWishlistCollection();

  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  const productObjectId = new ObjectId(productId);

  const existingWishlist = await collection.findOne({
    buyerId,
    productId: productObjectId,
  });

  if (existingWishlist) {
    throw new Error("Product already exists in your wishlist.");
  }

  const product = await getDB()
    .collection("products")
    .findOne({
      _id: productObjectId,
      status: "approved",
    });

  if (!product) {
    throw new Error("Product not found or unavailable.");
  }

  const wishlistItem: IWishlist = {
    buyerId,
    productId: productObjectId,
    createdAt: new Date(),
  };

  await collection.insertOne(wishlistItem);

  return wishlistItem;
};

// Get buyer wishlist
export const getBuyerWishlist = async (buyerId: string) => {
  const wishlist = await getWishlistCollection()
    .aggregate([
      {
        $match: { buyerId },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $lookup: {
          from: "products",
          localField: "productId",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        $match: {
          "product.status": "approved",
        },
      },
      {
        $project: {
          _id: 1,
          buyerId: 1,
          productId: 1,
          createdAt: 1,
          product: {
            _id: "$product._id",
            name: "$product.name",
            categoryId: "$product.categoryId",
            shortDescription: "$product.shortDescription",
            thumbnailImage: "$product.thumbnailImage",
            regularPrice: "$product.regularPrice",
            discountPrice: "$product.discountPrice",
            fileType: "$product.fileType",
          },
        },
      },
    ])
    .toArray();

  return wishlist;
};

// Remove product from wishlist
export const removeFromWishlist = async (
  buyerId: string,
  wishlistId: string,
) => {
  if (!ObjectId.isValid(wishlistId)) {
    throw new Error("Invalid wishlist ID.");
  }

  const result = await getWishlistCollection().deleteOne({
    _id: new ObjectId(wishlistId),
    buyerId,
  });

  if (result.deletedCount === 0) {
    throw new Error("Wishlist item not found.");
  }

  return result;
};