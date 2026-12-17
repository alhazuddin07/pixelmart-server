
import { Router } from "express";
import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyAdmin } from "../../middlewares/verify-admin.js";
import * as categoryController from "./category.controller.js";

const router = Router();

// Public: Get Active Categories
router.get("/active", categoryController.getActiveCategories);

// Admin: Category Management
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  categoryController.createCategory
);

router.get(
  "/",
  verifyToken,
  verifyAdmin,
  categoryController.getAllCategories
);

router.get(
  "/:id",
  verifyToken,
  verifyAdmin,
  categoryController.getCategoryById
);

router.patch(
  "/:id",
  verifyToken,
  verifyAdmin,
  categoryController.updateCategory
);

router.delete(
  "/:id",
  verifyToken,
  verifyAdmin,
  categoryController.deleteCategory
);

export default router;
