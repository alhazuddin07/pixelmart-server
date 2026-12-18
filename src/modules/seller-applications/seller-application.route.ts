
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyBuyer } from "../../middlewares/verify-buyer.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";

import * as sellerApplicationController from "./seller-application.controller.js";

const router = Router();

// Buyer Routes
router.post(
  "/",
  verifyToken,
  verifyBuyer,
  sellerApplicationController.submitSellerApplication
);

router.get(
  "/me",
  verifyToken,
  verifyBuyer,
  sellerApplicationController.getMyApplication
);

// Admin Routes
router.get(
  "/pending",
  verifyToken,
  verifyAdmin,
  sellerApplicationController.getPendingApplications
);

router.get(
  "/",
  verifyToken,
  verifyAdmin,
  sellerApplicationController.getAllApplications
);

router.get(
  "/:id",
  verifyToken,
  verifyAdmin,
  sellerApplicationController.getApplicationById
);

router.patch(
  "/:id/approve",
  verifyToken,
  verifyAdmin,
  sellerApplicationController.approveApplication
);

router.patch(
  "/:id/reject",
  verifyToken,
  verifyAdmin,
  sellerApplicationController.rejectApplication
);

export default router;
