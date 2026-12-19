
import type { ObjectId } from "mongodb";

export type ReviewStatus = "published" | "removed";

export interface IReview {
  _id?: ObjectId;

  productId: ObjectId;
  sellerId: string;

  buyerId: string;
  buyerName: string;
  buyerEmail: string;

  rating: number;
  comment: string;

  status: ReviewStatus;
  moderationReason?: string;

  createdAt: Date;
  updatedAt: Date;
}
