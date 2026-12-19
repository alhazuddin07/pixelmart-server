
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { IOrder } from "./order.interface.js";

const COLLECTION_NAME = "orders";
const COMMISSION_RATE = 0.10;

// Get all orders (Admin)
export const getAllOrders = async () => {
    const db = getDB();

    const orders = await db
        .collection<IOrder>(COLLECTION_NAME)
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

    return orders;
};

// Get single order by ID (Admin)
export const getOrderById = async (id: string) => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    const db = getDB();

    const order = await db
        .collection<IOrder>(COLLECTION_NAME)
        .findOne({
            _id: new ObjectId(id),
        });

    return order;
};

// Get orders of logged-in Buyer
export const getBuyerOrders = async (buyerId: string) => {
    const db = getDB();

    const orders = await db
        .collection<IOrder>(COLLECTION_NAME)
        .find({ buyerId })
        .sort({ createdAt: -1 })
        .toArray();

    return orders;
};

// Get successful sales of logged-in Seller
export const getSellerSales = async (sellerId: string) => {
    const db = getDB();

    const sales = await db
        .collection<IOrder>(COLLECTION_NAME)
        .aggregate([
            {
                $match: {
                    paymentStatus: "paid",
                    "items.sellerId": sellerId,
                },
            },
            {
                $unwind: "$items",
            },
            {
                $match: {
                    "items.sellerId": sellerId,
                },
            },
            {
                $project: {
                    _id: 0,
                    orderId: 1,
                    productId: "$items.productId",
                    productName: "$items.productName",
                    thumbnailImage: "$items.thumbnailImage",
                    purchaseDate: "$createdAt",
                    quantity: "$items.quantity",
                    grossSale: {
                        $multiply: [
                            "$items.price",
                            "$items.quantity",
                        ],
                    },
                    commission: {
                        $multiply: [
                            {
                                $multiply: [
                                    "$items.price",
                                    "$items.quantity",
                                ],
                            },
                            COMMISSION_RATE,
                        ],
                    },
                    netEarnings: {
                        $multiply: [
                            {
                                $multiply: [
                                    "$items.price",
                                    "$items.quantity",
                                ],
                            },
                            1 - COMMISSION_RATE,
                        ],
                    },
                },
            },
            {
                $sort: {
                    purchaseDate: -1,
                },
            },
        ])
        .toArray();

    return sales;
};

// Get earnings summary of logged-in Seller
export const getSellerEarnings = async (sellerId: string) => {
    const db = getDB();

    const result = await db
        .collection<IOrder>(COLLECTION_NAME)
        .aggregate([
            {
                $match: {
                    paymentStatus: "paid",
                    "items.sellerId": sellerId,
                },
            },
            {
                $unwind: "$items",
            },
            {
                $match: {
                    "items.sellerId": sellerId,
                },
            },
            {
                $group: {
                    _id: null,

                    totalSales: {
                        $sum: "$items.quantity",
                    },

                    grossSales: {
                        $sum: {
                            $multiply: [
                                "$items.price",
                                "$items.quantity",
                            ],
                        },
                    },

                    totalCommission: {
                        $sum: {
                            $multiply: [
                                {
                                    $multiply: [
                                        "$items.price",
                                        "$items.quantity",
                                    ],
                                },
                                COMMISSION_RATE,
                            ],
                        },
                    },

                    netEarnings: {
                        $sum: {
                            $multiply: [
                                {
                                    $multiply: [
                                        "$items.price",
                                        "$items.quantity",
                                    ],
                                },
                                1 - COMMISSION_RATE,
                            ],
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalSales: 1,
                    grossSales: 1,
                    totalCommission: 1,
                    netEarnings: 1,
                },
            },
        ])
        .toArray();

    return result[0] ?? {
        totalSales: 0,
        grossSales: 0,
        totalCommission: 0,
        netEarnings: 0,
    };
};
