
import { Router } from "express";
import healthRoutes from "../modules/health/health.route.js";
import userRoutes from "../modules/users/user.route.js";
import productRoutes from "../modules/products/product.route.js";
import categoryRoutes from "../modules/categories/category.route.js";
import adminProductRoutes from "../modules/products/product.admin.route.js";
import sellerApplicationRoutes from "../modules/seller-applications/seller-application.route.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/admin/products", adminProductRoutes);
router.use("/seller-applications", sellerApplicationRoutes);

export default router;
