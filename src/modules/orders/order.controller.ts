
import type { Request, Response } from "express";

import {
    getAllOrders,
    getOrderById,
    getBuyerOrders,
    getSellerSales,
    getSellerEarnings,
} from "./order.service.js";

// Get all orders (Admin)
export const getOrders = async (
    req: Request,
    res: Response
) => {
    try {
        const orders = await getAllOrders();

        return res.status(200).json({
            success: true,
            message: "Orders retrieved successfully.",
            data: orders,
        });
    } catch (error) {
        console.error("Get orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve orders.",
        });
    }
};

// Get single order details (Admin)
export const getOrderDetails = async (
    req: Request,
    res: Response
) => {
    try {
        const id = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Order ID is required.",
            });
        }

        const order = await getOrderById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order details retrieved successfully.",
            data: order,
        });
    } catch (error) {
        console.error("Get order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve order details.",
        });
    }
};

// Get logged-in Buyer's orders
export const getMyOrders = async (
    req: Request,
    res: Response
) => {
    try {
        const orders = await getBuyerOrders(req.user!.id);

        return res.status(200).json({
            success: true,
            message: "Your orders retrieved successfully.",
            data: orders,
        });
    } catch (error) {
        console.error("Get buyer orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your orders.",
        });
    }
};

// Get logged-in Seller's sales
export const getMySales = async (
    req: Request,
    res: Response
) => {
    try {
        const sales = await getSellerSales(req.user!.id);

        return res.status(200).json({
            success: true,
            message: "Seller sales retrieved successfully.",
            data: sales,
        });
    } catch (error) {
        console.error("Get seller sales error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve seller sales.",
        });
    }
};

// Get logged-in Seller's earnings
export const getMyEarnings = async (
    req: Request,
    res: Response
) => {
    try {
        const earnings = await getSellerEarnings(req.user!.id);

        return res.status(200).json({
            success: true,
            message: "Seller earnings retrieved successfully.",
            data: earnings,
        });
    } catch (error) {
        console.error("Get seller earnings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve seller earnings.",
        });
    }
};
