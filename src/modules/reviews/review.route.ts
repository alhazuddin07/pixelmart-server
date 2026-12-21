
import { Router } from "express";
import { verifyToken } from "../../middlewares/verify-token.js";
import { verifyBuyer } from "../../middlewares/verify-buyer.js";
import * as reviewController from "./review.controller.js";
import { verifySeller } from "../../middlewares/verify-seller.js";
import * as sellerReviewController from "./seller-review.controller.js";

const router = Router();

// Public: Get reviews of a product
router.get("/product/:productId", reviewController.getProductReviews);

// Public: Get featured reviews for homepage
router.get("/featured", reviewController.getFeaturedReviews);

// Protected: Buyer routes
router.use(verifyToken, verifyBuyer);

// Create a review
router.post("/", reviewController.createReview);

// Get logged-in buyer's reviews
router.get("/my-reviews", reviewController.getBuyerReviews);

// Update own review
router.patch("/:id", reviewController.updateReview);

// Delete own review
router.delete("/:id", reviewController.deleteReview);

// Protected: Seller review routes
export const sellerReviewRouter = Router();

sellerReviewRouter.use(verifyToken, verifySeller);

sellerReviewRouter.get(
  "/",
  sellerReviewController.getMySellerReviews
);


export default router;
