
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "pixelmart";

if (!uri) {
  throw new Error("MONGODB_URI is missing from environment variables");
}

export const client = new MongoClient(uri);

const database: Db = client.db(dbName);

export const connectDB = async (): Promise<void> => {
  try {
    await client.connect();

    await database.command({ ping: 1 });

    // Review indexes
    const reviewsCollection = database.collection("reviews");

    await reviewsCollection.createIndex(
      { productId: 1, buyerId: 1 },
      {
        unique: true,
        name: "unique_product_buyer_review",
      }
    );

    await reviewsCollection.createIndex(
      { productId: 1, status: 1, createdAt: -1 },
      {
        name: "product_reviews_lookup",
      }
    );

    await reviewsCollection.createIndex(
      { buyerId: 1, createdAt: -1 },
      {
        name: "buyer_reviews_lookup",
      }
    );

    // Pending checkout protection
    const ordersCollection = database.collection("orders");

    await ordersCollection.createIndex(
      {
        buyerId: 1,
        "items.productId": 1,
      },
      {
        unique: true,
        name: "unique_buyer_pending_product",
        partialFilterExpression: {
          paymentStatus: "pending",
        },
      }
    );


    // Wishlist indexes
    const wishlistsCollection = database.collection("wishlists");

    await wishlistsCollection.createIndex(
      { buyerId: 1, productId: 1 },
      {
        unique: true,
        name: "unique_buyer_wishlist_product",
      }
    );

    await wishlistsCollection.createIndex(
      { buyerId: 1, createdAt: -1 },
      {
        name: "buyer_wishlist_lookup",
      }
    );

    console.log("Wishlist indexes created successfully.");
    console.log(`MongoDB connected successfully: ${dbName}`);
    console.log("Review indexes created successfully.");
    console.log("Pending checkout protection index created successfully.");

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export const getDB = (): Db => {
  return database;
};
