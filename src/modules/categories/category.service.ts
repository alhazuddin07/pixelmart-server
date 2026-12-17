
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { ICategory } from "./category.interface.js";

const getCategoryCollection = () => {
  return getDB().collection<ICategory>("categories");
};

// Create Category
export const createCategory = async (
  categoryData: Pick<ICategory, "name" | "slug" | "description" | "image">
) => {
  const now = new Date();

  const category: ICategory = {
    ...categoryData,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getCategoryCollection().insertOne(category);

  return {
    ...category,
    _id: result.insertedId,
  };
};

// Get All Active Categories
export const getActiveCategories = async () => {
  return getCategoryCollection()
    .find({ isActive: true })
    .sort({ name: 1 })
    .toArray();
};

// Get All Categories (Admin)
export const getAllCategories = async () => {
  return getCategoryCollection()
    .find()
    .sort({ createdAt: -1 })
    .toArray();
};

// Get Category By ID
export const getCategoryById = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getCategoryCollection().findOne({
    _id: new ObjectId(id),
  });
};

// Update Category
export const updateCategory = async (
  id: string,
  updateData: Partial<ICategory>
) => {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const allowedFields = ["name", "slug", "description", "image", "isActive"];

  const updates: Partial<ICategory> = {};

  for (const field of allowedFields) {
    if (updateData[field as keyof ICategory] !== undefined) {
      Object.assign(updates, {
        [field]: updateData[field as keyof ICategory],
      });
    }
  }

  return getCategoryCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );
};

// Delete Category
export const deleteCategory = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getCategoryCollection().deleteOne({
    _id: new ObjectId(id),
  });
};
