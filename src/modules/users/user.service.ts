import { getDB } from "../../config/db.js";
import type { IUser } from "./user.interface.js";

const COLLECTION_NAME = "user";

export const getAllUsers = async () => {
    const db = getDB();

    const users = await db
        .collection<IUser>(COLLECTION_NAME)
        .find({})
        .project({
            name: 1,
            email: 1,
            image: 1,
            role: 1,
            createdAt: 1,
        })
        .sort({ createdAt: -1 })
        .toArray();

    return users;
};