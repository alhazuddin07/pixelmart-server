import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";

import { getUsers } from "./user.controller.js";

const router = Router();

router.get("/", verifyToken, verifyAdmin, getUsers);

export default router;