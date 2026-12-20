
import type { ObjectId } from "mongodb";

export interface IWishlist {
  _id?: ObjectId;
  buyerId: string;
  productId: ObjectId;
  createdAt: Date;
}
