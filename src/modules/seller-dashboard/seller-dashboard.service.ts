
import { getDB } from "../../config/db.js";
import type { IProduct } from "../products/product.interface.js";
import type { IOrder } from "../orders/order.interface.js";
import type {
    ISellerDashboardResponse,
    IMonthlySales,
    IBestSellingProduct,
} from "./seller-dashboard.interface.js";

const COMMISSION_RATE = 0.10;

export const getSellerDashboardData = async (
    sellerId: string
): Promise<ISellerDashboardResponse> => {
    const db = getDB();

    const productCollection = db.collection<IProduct>("products");
    const orderCollection = db.collection<IOrder>("orders");
    const reviewCollection = db.collection("reviews");

    // 1. Get Product Statistics
    const productStats = await productCollection
        .aggregate([
            {
                $match: {
                    sellerId,
                },
            },
            {
                $group: {
                    _id: null,
                    totalProducts: { $sum: 1 },
                    approvedProducts: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "approved"] },
                                1,
                                0,
                            ],
                        },
                    },
                    pendingProducts: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "pending"] },
                                1,
                                0,
                            ],
                        },
                    },
                    rejectedProducts: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "rejected"] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
        ])
        .toArray();

    // 2. Get Sales and Earnings Statistics
    const salesStats = await orderCollection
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

                    grossEarnings: {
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
        ])
        .toArray();

    // 3. Get Monthly Sales and Earnings (Last 6 Months)
    const monthlySales = await orderCollection
        .aggregate<IMonthlySales>([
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
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                    },
                    sales: {
                        $sum: "$items.quantity",
                    },
                    earnings: {
                        $sum: {
                            $multiply: [
                                "$items.price",
                                "$items.quantity",
                                1 - COMMISSION_RATE,
                            ],
                        },
                    },
                },
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1,
                },
            },
            {
                $project: {
                    _id: 0,
                    month: {
                        $concat: [
                            {
                                $toString: "$_id.year",
                            },
                            "-",
                            {
                                $cond: [
                                    { $lt: ["$_id.month", 10] },
                                    {
                                        $concat: [
                                            "0",
                                            { $toString: "$_id.month" },
                                        ],
                                    },
                                    { $toString: "$_id.month" },
                                ],
                            },
                        ],
                    },
                    sales: 1,
                    earnings: 1,
                },
            },
        ])
        .toArray();

    // 4. Get Best-Selling Products
    const bestSellingProducts = await orderCollection
        .aggregate<IBestSellingProduct>([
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
                    _id: "$items.productId",
                    productName: {
                        $first: "$items.productName",
                    },
                    thumbnailImage: {
                        $first: "$items.thumbnailImage",
                    },
                    totalSold: {
                        $sum: "$items.quantity",
                    },
                    totalRevenue: {
                        $sum: {
                            $multiply: [
                                "$items.price",
                                "$items.quantity",
                            ],
                        },
                    },
                },
            },
            {
                $sort: {
                    totalSold: -1,
                },
            },
            {
                $limit: 5,
            },
            {
                $project: {
                    _id: 0,
                    productId: {
                        $toString: "$_id",
                    },
                    productName: 1,
                    thumbnailImage: 1,
                    totalSold: 1,
                    totalRevenue: 1,
                },
            },
        ])
        .toArray();

    // 5. Get Seller Average Rating
    const reviewStats = await reviewCollection
        .aggregate([
            {
                $match: {
                    sellerId,
                    status: "published",
                },
            },
            {
                $group: {
                    _id: null,
                    averageRating: {
                        $avg: "$rating",
                    },
                    totalReviews: {
                        $sum: 1,
                    },
                },
            },
        ])
        .toArray();

    const averageRating = reviewStats[0]?.averageRating ?? null;

    const products = {
        totalProducts: productStats[0]?.totalProducts ?? 0,
        approvedProducts: productStats[0]?.approvedProducts ?? 0,
        pendingProducts: productStats[0]?.pendingProducts ?? 0,
        rejectedProducts: productStats[0]?.rejectedProducts ?? 0,
    };

    const sales = {
        totalSales: salesStats[0]?.totalSales ?? 0,
        grossEarnings: salesStats[0]?.grossEarnings ?? 0,
        totalCommission: salesStats[0]?.totalCommission ?? 0,
        netEarnings: salesStats[0]?.netEarnings ?? 0,
    };

    return {
        stats: {
            ...products,
            ...sales,
            averageRating,
        },
        monthlySales,
        bestSellingProducts,
    };
};
