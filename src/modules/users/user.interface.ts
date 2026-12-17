
export type UserRole = "buyer" | "seller" | "admin";

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  createdAt: Date;
}
