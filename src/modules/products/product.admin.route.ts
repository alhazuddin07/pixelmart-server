
import { Router } from "express";
import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";
import * as adminProductController from "./product.admin.controller.js";

const router = Router();

// All routes require Admin authentication
router.use(verifyToken, verifyAdmin);

// Get all products
router.get("/", adminProductController.getAllProducts);

// Get pending products
router.get("/pending", adminProductController.getPendingProducts);

// Approve product
router.patch("/:id/approve", adminProductController.approveProduct);

// Reject product
router.patch("/:id/reject", adminProductController.rejectProduct);

export default router;
