
import type { Request, Response } from "express";

import {
    addToWishlist,
    getBuyerWishlist,
    removeFromWishlist,
} from "./wishlist.service.js";

// Add product to wishlist
export const addWishlistItem = async (
    req: Request,
    res: Response,
) => {
    try {
        const buyerId = req.user!.id;
        const { productId } = req.body;

        if (!productId || typeof productId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Product ID is required.",
            });
        }

        const result = await addToWishlist(buyerId, productId);

        return res.status(201).json({
            success: true,
            message: "Product added to wishlist successfully.",
            data: result,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Something went wrong.";

        const statusCode =
            message.includes("already exists") ? 409 :
                message.includes("Invalid") ? 400 :
                    message.includes("not found") ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message,
        });
    }
};

// Get buyer wishlist
export const getMyWishlist = async (
    req: Request,
    res: Response,
) => {
    try {
        const buyerId = req.user!.id;

        const result = await getBuyerWishlist(buyerId);

        return res.status(200).json({
            success: true,
            message: "Wishlist retrieved successfully.",
            data: result,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve wishlist.",
        });
    }
};

// Remove wishlist item
export const deleteWishlistItem = async (
    req: Request,
    res: Response,
) => {
    try {
        const buyerId = req.user!.id;
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid wishlist item ID.",
            });
        }

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Wishlist item ID is required.",
            });
        }

        await removeFromWishlist(buyerId, id);

        return res.status(200).json({
            success: true,
            message: "Wishlist item removed successfully.",
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Something went wrong.";

        const statusCode = message.includes("Invalid") ? 400 :
            message.includes("not found") ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message,
        });
    }
};
