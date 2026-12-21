
import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import * as reviewService from "./review.service.js";

// Create a review
export const createReview = async (req: Request, res: Response) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (typeof comment !== "string" || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review comment is required.",
      });
    }

    if (comment.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Review cannot exceed 2000 characters.",
      });
    }

    const review = await reviewService.createReview({
      productId: new ObjectId(productId),
      buyerId: req.user!.id,
      buyerName: req.user!.name,
      buyerEmail: req.user!.email,
      rating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      data: review,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create review.";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

// Get reviews of a product
export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await reviewService.getProductReviews(
      req.params.productId as string
    );

    return res.status(200).json({
      success: true,
      message: "Product reviews retrieved successfully.",
      data: reviews,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to get reviews.";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

// Get logged-in buyer's reviews
export const getBuyerReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await reviewService.getBuyerReviews(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Your reviews retrieved successfully.",
      data: reviews,
    });
  } catch (error) {
    console.error("Get buyer reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your reviews.",
    });
  }
};

// Update own review
export const updateReview = async (req: Request, res: Response) => {
  try {
    const { rating, comment } = req.body;
    const id = req.params.id as string;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (typeof comment !== "string" || !comment.trim() || comment.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment must be between 1 and 2000 characters.",
      });
    }

    const review = await reviewService.updateReview(
      id,
      req.user!.id,
      rating,
      comment.trim()
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized to update it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      data: review,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update review.";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

// Delete own review
export const deleteReview = async (req: Request, res: Response) => {
  try {
    const deleted = await reviewService.deleteReview(
      req.params.id as string,
      req.user!.id
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete review.";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

// Get latest published reviews for homepage
export const getFeaturedReviews = async (
  req: Request,
  res: Response
) => {
  try {
    const reviews = await reviewService.getFeaturedReviews();

    return res.status(200).json({
      success: true,
      message: "Featured reviews retrieved successfully.",
      data: reviews,
    });
  } catch (error) {
    console.error("Get featured reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve featured reviews.",
    });
  }
};
