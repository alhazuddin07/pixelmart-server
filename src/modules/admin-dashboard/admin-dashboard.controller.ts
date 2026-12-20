
import type { Request, Response } from "express";

import { getAdminDashboardData } from "./admin-dashboard.service.js";

export const getAdminDashboard = async (
  req: Request,
  res: Response
) => {
  try {
    const dashboardData = await getAdminDashboardData();

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data retrieved successfully.",
      data: dashboardData,
    });
  } catch (error) {
    console.error("Get admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admin dashboard data.",
    });
  }
};
