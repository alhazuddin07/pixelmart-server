
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyBuyer } from "../../middlewares/verify-buyer.js";

import * as paymentController from "./payment.controller.js";

const router = Router();

// Buyer Checkout
router.post(
    "/checkout",
    verifyToken,
    verifyBuyer,
    paymentController.createCheckout
);

export default router;
