
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifySeller } from "../../middlewares/verify-seller.js";
import { uploadDigitalFile as uploadDigitalFileMiddleware } from "../../middlewares/upload-digital-file.js";

import * as productController from "./product.controller.js";
import * as digitalFileController from "./digital-file.controller.js";

const router = Router();

// All routes require authenticated Seller
router.use(verifyToken, verifySeller);

// Upload Private Digital Product File
router.post(
  "/upload-digital-file",
  uploadDigitalFileMiddleware,
  digitalFileController.uploadDigitalFile
);

// Create Product
router.post("/", productController.createProduct);

// Get Seller Products
router.get("/", productController.getSellerProducts);

// Get Single Seller Product
router.get("/:id", productController.getSellerProductById);

// Update Seller Product
router.patch("/:id", productController.updateSellerProduct);

// Delete Seller Product
router.delete("/:id", productController.deleteSellerProduct);

export default router;
