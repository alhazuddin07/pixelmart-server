
import { Router } from "express";
import healthRoutes from "../modules/health/health.route.js";
import userRoutes from "../modules/users/user.route.js";
import productRoutes from "../modules/products/product.route.js";
import categoryRoutes from "../modules/categories/category.route.js";
import adminProductRoutes from "../modules/products/product.admin.route.js";
import sellerApplicationRoutes from "../modules/seller-applications/seller-application.route.js";
import { adminOrderRouter, buyerOrderRouter,sellerOrderRouter } from "../modules/orders/order.route.js";
import paymentRoutes from "../modules/payments/payment.route.js";
import sellerDashboardRoutes from "../modules/seller-dashboard/seller-dashboard.route.js";
import reviewRoutes from "../modules/reviews/review.route.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/user", userRoutes);

router.use("/admin/orders", adminOrderRouter);
router.use("/orders", buyerOrderRouter);
router.use("/seller", sellerOrderRouter);

router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/admin/products", adminProductRoutes);

router.use("/seller-applications", sellerApplicationRoutes);
router.use("/payments", paymentRoutes);
router.use("/seller/dashboard", sellerDashboardRoutes);

// Review routes
router.use("/reviews", reviewRoutes);

export default router;
