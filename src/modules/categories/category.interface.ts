
import type { ObjectId } from "mongodb";

export interface ICategory {
  _id?: ObjectId;

  name: string;
  slug: string;
  description?: string;

  image?: string;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}
