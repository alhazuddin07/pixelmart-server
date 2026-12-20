
import { Router } from "express";

import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyBuyer } from "../../middlewares/verify-buyer.js";

import {
  addWishlistItem,
  getMyWishlist,
  deleteWishlistItem,
} from "./wishlist.controller.js";

const router = Router();

// All wishlist routes require Buyer authentication
router.use(verifyToken, verifyBuyer);

// Add product to wishlist
router.post("/", addWishlistItem);

// Get buyer wishlist
router.get("/", getMyWishlist);

// Remove wishlist item
router.delete("/:id", deleteWishlistItem);

export default router;
