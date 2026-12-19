
import type { Request, Response } from "express";
import { getSellerDashboardData } from "./seller-dashboard.service.js";

// Get logged-in Seller Dashboard Data
export const getSellerDashboard = async (
    req: Request,
    res: Response
) => {
    try {
        const sellerId = req.user!.id;

        const dashboardData = await getSellerDashboardData(sellerId);

        return res.status(200).json({
            success: true,
            message: "Seller dashboard data retrieved successfully.",
            data: dashboardData,
        });
    } catch (error) {
        console.error("Get seller dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve seller dashboard data.",
        });
    }
};
