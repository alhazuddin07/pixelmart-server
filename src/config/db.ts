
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

    console.log(`MongoDB connected successfully: ${dbName}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export const getDB = (): Db => {
  return database;
};
