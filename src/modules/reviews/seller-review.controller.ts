
import type { Request, Response } from "express";
import { getSellerReviews } from "./review.service.js";

export const getMySellerReviews = async (
  req: Request,
  res: Response
) => {
  try {
    const sellerId = req.user!.id;

    const productId =
      typeof req.query.productId === "string"
        ? req.query.productId
        : undefined;

    let rating: number | undefined;

    if (req.query.rating !== undefined) {
      const ratingValue = Number(req.query.rating);

      if (!Number.isInteger(ratingValue)) {
        return res.status(400).json({
          success: false,
          message: "Rating must be a valid number.",
        });
      }

      rating = ratingValue;
    }

    const reviews = await getSellerReviews(
      sellerId,
      productId,
      rating
    );

    return res.status(200).json({
      success: true,
      message: "Seller reviews retrieved successfully.",
      data: reviews,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to retrieve seller reviews.";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};
