
import { getDB } from "../../config/db.js";

export const getAdminDashboardData = async () => {
  const db = getDB();

  const usersCollection = db.collection("user");
  const productsCollection = db.collection("products");
  const ordersCollection = db.collection("orders");
  const applicationsCollection = db.collection("sellerApplications");
  const categoriesCollection = db.collection("categories");

  const [
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingProducts,
    pendingApplications,
    totalOrders,
    revenueResult,
    monthlyStats,
    registrationStats,
    categoryStats,
  ] = await Promise.all([
    usersCollection.countDocuments(),

    usersCollection.countDocuments({ role: "seller" }),

    usersCollection.countDocuments({ role: "buyer" }),

    productsCollection.countDocuments(),

    productsCollection.countDocuments({ status: "pending" }),

    applicationsCollection.countDocuments({ status: "pending" }),

    ordersCollection.countDocuments(),

    ordersCollection.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]).toArray(),

    ordersCollection.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: 1 },
          revenue: { $sum: "$totalAmount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]).toArray(),

    usersCollection.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          users: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]).toArray(),

    categoriesCollection.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "categoryId",
          as: "products",
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          totalProducts: { $size: "$products" },
        },
      },
      { $sort: { totalProducts: -1 } },
    ]).toArray(),
  ]);

  const totalPendingApprovals =
    pendingProducts + pendingApplications;

  return {
    overview: {
      totalUsers,
      totalSellers,
      totalBuyers,
      totalProducts,
      pendingApprovals: totalPendingApprovals,
      pendingProducts,
      pendingApplications,
      totalOrders,
      grossRevenue: revenueResult[0]?.totalRevenue ?? 0,
    },

    monthlyStats: monthlyStats.map((item) => ({
      month: `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
      sales: item.sales,
      revenue: item.revenue,
    })),

    registrationStats: registrationStats.map((item) => ({
      month: `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
      users: item.users,
    })),

    categoryStats: categoryStats.map((item) => ({
      categoryId: item._id,
      categoryName: item.name,
      totalProducts: item.totalProducts,
    })),
  };
};