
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

    // Prevent duplicate reviews from the same buyer for a product
    await reviewsCollection.createIndex(
      { productId: 1, buyerId: 1 },
      {
        unique: true,
        name: "unique_product_buyer_review",
      }
    );

    // Optimize public product review queries
    await reviewsCollection.createIndex(
      { productId: 1, status: 1, createdAt: -1 },
      {
        name: "product_reviews_lookup",
      }
    );

    // Optimize buyer's review history
    await reviewsCollection.createIndex(
      { buyerId: 1, createdAt: -1 },
      {
        name: "buyer_reviews_lookup",
      }
    );

    console.log(`MongoDB connected successfully: ${dbName}`);
    console.log("Review indexes created successfully.");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export const getDB = (): Db => {
  return database;
};
