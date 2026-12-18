
import type { Request, Response } from "express";
import {
  createSellerApplication,
  getMySellerApplication,
  getAllSellerApplications,
  getPendingSellerApplications,
  getSellerApplicationById,
} from "./seller-application.service.js";

import {
  approveSellerApplication,
  rejectSellerApplication,
} from "./seller-application.service.js";

// Submit Seller Application
export const submitSellerApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const { experience, reason, portfolioUrl } = req.body;

    if (
      typeof experience !== "string" ||
      !experience.trim() ||
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Experience and reason are required.",
      });
    }

    if (
      portfolioUrl !== undefined &&
      typeof portfolioUrl !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Portfolio URL must be a string.",
      });
    }

    if (portfolioUrl?.trim()) {
      try {
        new URL(portfolioUrl);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid portfolio URL.",
        });
      }
    }

    const userId = req.user!.id;

    const existingApplication = await getMySellerApplication(userId);

    if (existingApplication?.status === "pending") {
      return res.status(409).json({
        success: false,
        message: "You already have a pending seller application.",
      });
    }

    const application = await createSellerApplication({
      userId,
      fullName: req.user!.name,
      email: req.user!.email,
      experience: experience.trim(),
      reason: reason.trim(),
      ...(portfolioUrl?.trim()
        ? { portfolioUrl: portfolioUrl.trim() }
        : {}),
    });

    return res.status(201).json({
      success: true,
      message: "Seller application submitted successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Submit seller application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit seller application.",
    });
  }
};

// Get My Seller Application
export const getMyApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const application = await getMySellerApplication(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Seller application retrieved successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Get my application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller application.",
    });
  }
};

// Admin: Get All Applications
export const getAllApplications = async (
  _req: Request,
  res: Response
) => {
  try {
    const applications = await getAllSellerApplications();

    return res.status(200).json({
      success: true,
      message: "Seller applications retrieved successfully.",
      data: applications,
    });
  } catch (error) {
    console.error("Get all applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller applications.",
    });
  }
};

// Admin: Get Pending Applications
export const getPendingApplications = async (
  _req: Request,
  res: Response
) => {
  try {
    const applications = await getPendingSellerApplications();

    return res.status(200).json({
      success: true,
      message: "Pending applications retrieved successfully.",
      data: applications,
    });
  } catch (error) {
    console.error("Get pending applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pending applications.",
    });
  }
};

// Admin: Get Single Application
export const getApplicationById = async (
  req: Request,
  res: Response
) => {
  try {
    const applicationId = Array.isArray(req.params.id)
      ? req.params.id[0] ?? ""
      : req.params.id;
    const application = await getSellerApplicationById(applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Seller application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seller application retrieved successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Get application by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller application.",
    });
  }
};


// Admin: Approve Seller Application
export const approveApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const applicationId = Array.isArray(req.params.id)
      ? req.params.id[0] ?? ""
      : req.params.id;
    const application = await approveSellerApplication(
      applicationId,
      req.user!.id
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message:
          "Application not found, already reviewed, or applicant is not a buyer.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seller application approved successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Approve application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve seller application.",
    });
  }
};

// Admin: Reject Seller Application
export const rejectApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required.",
      });
    }

    const applicationId = Array.isArray(req.params.id)
      ? req.params.id[0] ?? ""
      : req.params.id;
    const application = await rejectSellerApplication(
      applicationId,
      req.user!.id,
      reason.trim()
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or already reviewed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seller application rejected successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Reject application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject seller application.",
    });
  }
};

