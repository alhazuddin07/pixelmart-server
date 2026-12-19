import type { ObjectId } from "mongodb";

export type UserRole = "buyer" | "seller" | "admin";

export interface IUser {
    _id?: ObjectId;
    name: string;
    email: string;
    image?: string;
    role: UserRole;
    createdAt: Date;
}