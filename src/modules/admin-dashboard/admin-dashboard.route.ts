
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";

import { getAdminDashboard } from "./admin-dashboard.controller.js";

const router = Router();

// Admin Dashboard - Authenticated Admin Only
router.get(
  "/",
  verifyToken,
  verifyAdmin,
  getAdminDashboard
);

export default router;
