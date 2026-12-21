
import type { ObjectId } from "mongodb";

export type ProductStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived";

export interface IDigitalFile {
  storageKey: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface IProduct {
  _id?: ObjectId;

  sellerId: string;

  name: string;
  categoryId: ObjectId;
  shortDescription: string;
  fullDescription: string;

  thumbnailImage: string;
  previewImages: string[];

  digitalFile: IDigitalFile;

  regularPrice: number;
  discountPrice?: number;

  tags: string[];
  fileType: string;
  fileSize: number;

  status: ProductStatus;
  rejectionReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface IApprovedProductsQuery {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  fileType?: string;
  sort?: "newest" | "price-low" | "price-high" | "rating";
  page?: number;
  limit?: number;
}
