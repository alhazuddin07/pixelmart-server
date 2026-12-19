
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";
import { verifyBuyer } from "../../middlewares/verify-buyer.js";
import { verifySeller } from "../../middlewares/verify-seller.js";

import {
    getOrders,
    getOrderDetails,
    getMyOrders,
    getMySales,
    getMyEarnings,
} from "./order.controller.js";

// Admin Routes
const adminOrderRouter = Router();

adminOrderRouter.use(verifyToken, verifyAdmin);

adminOrderRouter.get("/", getOrders);
adminOrderRouter.get("/:id", getOrderDetails);

// Buyer Routes
const buyerOrderRouter = Router();

buyerOrderRouter.use(verifyToken, verifyBuyer);

buyerOrderRouter.get("/my-orders", getMyOrders);

// Seller Routes
const sellerOrderRouter = Router();

sellerOrderRouter.use(verifyToken, verifySeller);

sellerOrderRouter.get("/sales", getMySales);
sellerOrderRouter.get("/earnings", getMyEarnings);

export {
    adminOrderRouter,
    buyerOrderRouter,
    sellerOrderRouter,
};
