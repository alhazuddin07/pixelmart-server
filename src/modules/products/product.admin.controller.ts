
import type { Request, Response } from "express";
import * as adminProductService from "./product.admin.service.js";

// Get All Products
export const getAllProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await adminProductService.getAllProducts();

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};

// Get Pending Products
export const getPendingProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await adminProductService.getPendingProducts();

    return res.status(200).json({
      success: true,
      message: "Pending products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    console.error("Get pending products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pending products.",
    });
  }
};

// Approve Product
export const approveProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await adminProductService.approveProduct(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or already processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product approved successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Approve product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve product.",
    });
  }
};

// Reject Product
export const rejectProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;
    const { reason } = req.body;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required.",
      });
    }

    const product = await adminProductService.rejectProduct(
      id,
      reason.trim()
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or already processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product rejected successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Reject product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject product.",
    });
  }
};
