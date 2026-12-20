import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IUser, UserRole } from "./user.interface.js";

const COLLECTION_NAME = "user";

export const getAllUsers = async () => {
    const db = getDB();

    return db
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
};

export const updateUserRole = async (
    userId: string,
    role: UserRole
) => {
    if (!ObjectId.isValid(userId)) {
        return null;
    }

    const db = getDB();
    const usersCollection = db.collection<IUser>(COLLECTION_NAME);
    const _id = new ObjectId(userId);

    const result = await usersCollection.updateOne(
        { _id },
        {
            $set: {
                role,
                updatedAt: new Date(),
            },
        }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return usersCollection.findOne(
        { _id },
        {
            projection: {
                name: 1,
                email: 1,
                image: 1,
                role: 1,
                createdAt: 1,
            },
        }
    );
};


// Get Featured Creators (Public)
export const getFeaturedCreators = async () => {
    const db = getDB();

    return db
        .collection<IUser>(COLLECTION_NAME)
        .aggregate([
            {
                $match: {
                    role: "seller",
                },
            },
            {
                $lookup: {
                    from: "products",
                    let: {
                        sellerId: {
                            $toString: "$_id",
                        },
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: [
                                                "$sellerId",
                                                "$$sellerId",
                                            ],
                                        },
                                        {
                                            $eq: [
                                                "$status",
                                                "approved",
                                            ],
                                        },
                                    ],
                                },
                            },
                        },
                        {
                            $count: "productCount",
                        },
                    ],
                    as: "productData",
                },
            },
            {
                $addFields: {
                    approvedProductCount: {
                        $ifNull: [
                            {
                                $arrayElemAt: [
                                    "$productData.productCount",
                                    0,
                                ],
                            },
                            0,
                        ],
                    },
                },
            },
            {
                $match: {
                    approvedProductCount: {
                        $gt: 0,
                    },
                },
            },
            {
                $sort: {
                    approvedProductCount: -1,
                    createdAt: -1,
                },
            },
            {
                $limit: 4,
            },
            {
                $project: {
                    name: 1,
                    email: 1,
                    image: 1,
                    approvedProductCount: 1,
                },
            },
        ])
        .toArray();
};
