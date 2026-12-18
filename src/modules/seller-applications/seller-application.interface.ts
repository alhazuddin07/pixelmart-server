
import type { ObjectId } from "mongodb";

export type SellerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface ISellerApplication {
  _id?: ObjectId;

  userId: string;
  fullName: string;
  email: string;

  experience: string;
  reason: string;
  portfolioUrl?: string;

  status: SellerApplicationStatus;
  rejectionReason?: string;

  reviewedBy?: string;
  reviewedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}
