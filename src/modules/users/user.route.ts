
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";

import {
    getUsers,
    changeUserRole,
    getFeaturedCreators,
} from "./user.controller.js";

const router = Router();

// Public Routes
router.get("/featured-creators", getFeaturedCreators);

// Admin-only Routes
router.use(verifyToken, verifyAdmin);

router.get("/", getUsers);
router.patch("/:id/role", changeUserRole);

export default router;
