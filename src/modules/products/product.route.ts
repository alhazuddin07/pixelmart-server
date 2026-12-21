
import { Router } from "express";

import { verifyBuyer } from "../../middlewares/verify-buyer.js";
import { verifyToken } from "../../middlewares/verify-token.js";
import { verifySeller } from "../../middlewares/verify-seller.js";
import { uploadDigitalFile as uploadDigitalFileMiddleware } from "../../middlewares/upload-digital-file.js";

import * as productController from "./product.controller.js";
import * as digitalFileController from "./digital-file.controller.js";

const router = Router();

// Public Product Routes
router.get("/public", productController.getApprovedProducts);
router.get("/public/:id", productController.getApprovedProductById);

// Get Trending Products
router.get("/trending", productController.getTrendingProducts);

// Buyer-only Download History
router.get(
    "/download-history",
    verifyToken,
    verifyBuyer,
    digitalFileController.getBuyerDownloadHistory
);

// Buyer-only Digital File Download
router.get(
    "/:productId/download",
    verifyToken,
    verifyBuyer,
    digitalFileController.downloadDigitalFile
);

// All routes below require authenticated Seller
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
