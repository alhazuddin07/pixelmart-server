
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifySeller } from "../../middlewares/verify-seller.js";

import { getSellerDashboard } from "./seller-dashboard.controller.js";

const router = Router();

// Seller Dashboard - Authenticated Seller Only
router.get(
    "/",
    verifyToken,
    verifySeller,
    getSellerDashboard
);

export default router;
