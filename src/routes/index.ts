
import { Router } from "express";
import aiRoutes from "../modules/ai/ai.route.js";
import healthRoutes from "../modules/health/health.route.js";
import userRoutes from "../modules/users/user.route.js";

import productRoutes from "../modules/products/product.route.js";
import categoryRoutes from "../modules/categories/category.route.js";
import adminProductRoutes from "../modules/products/product.admin.route.js";
import wishlistRoutes from "../modules/wishlists/wishlist.route.js";
import adminDashboardRoutes from "../modules/admin-dashboard/admin-dashboard.route.js";

import sellerApplicationRoutes from "../modules/seller-applications/seller-application.route.js";

import {
  adminOrderRouter,
  buyerOrderRouter,
  sellerOrderRouter,
} from "../modules/orders/order.route.js";

import paymentRoutes from "../modules/payments/payment.route.js";
import sellerDashboardRoutes from "../modules/seller-dashboard/seller-dashboard.route.js";

import reviewRoutes, {
  sellerReviewRouter,
} from "../modules/reviews/review.route.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/user", userRoutes);

// Admin Dashboard
router.use("/admin/dashboard", adminDashboardRoutes);

// Order routes
router.use("/admin/orders", adminOrderRouter);
router.use("/orders", buyerOrderRouter);
router.use("/seller", sellerOrderRouter);

// Product routes
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/admin/products", adminProductRoutes);

// Seller routes
router.use("/seller-applications", sellerApplicationRoutes);
router.use("/seller/dashboard", sellerDashboardRoutes);
router.use("/seller/reviews", sellerReviewRouter);

// Payment routes
router.use("/payments", paymentRoutes);

// Wishlist routes
router.use("/wishlist", wishlistRoutes);

// AI Assistant routes
router.use("/ai", aiRoutes);

// Review routes
router.use("/reviews", reviewRoutes);

export default router;
