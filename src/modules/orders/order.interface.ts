
import type { ObjectId } from "mongodb";

export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface IOrderItem {
  productId: ObjectId;
  sellerId: string;
  productName: string;
  thumbnailImage: string;
  price: number;
  quantity: number;
}

export interface IOrder {
  _id?: ObjectId;
  orderId: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: IOrderItem[];
  subtotal: number;
  commission: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: OrderStatus;
  transactionId?: string;
  createdAt: Date;
  updatedAt: Date;

  stripeSessionId?: string;
  paymentIntentId?: string;
}
