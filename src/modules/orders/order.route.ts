
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";

import {
    getOrders,
    getOrderDetails,
} from "./order.controller.js";

const router = Router();

// All routes require Admin authentication
router.use(verifyToken, verifyAdmin);

// Get all orders
router.get("/", getOrders);

// Get single order details
router.get("/:id", getOrderDetails);

export default router;
