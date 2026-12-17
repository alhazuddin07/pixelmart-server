
import type { Request, Response } from "express";
import * as productService from "./product.service.js";

// Create Product
export const createProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await productService.createProduct({
      ...req.body,
      sellerId: req.user!.id,
    });

    return res.status(201).json({
      success: true,
      message: "Product submitted for approval.",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};

// Get Seller Products
export const getSellerProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await productService.getSellerProducts(
      req.user!.id
    );

    return res.status(200).json({
      success: true,
      message: "Seller products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    console.error("Get seller products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};

// Get Single Seller Product
export const getSellerProductById = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await productService.getSellerProductById(
      req.params.id as string,
      req.user!.id
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve product.",
    });
  }
};

// Update Seller Product
export const updateSellerProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await productService.updateSellerProduct(
      req.params.id as string,
      req.user!.id,
      req.body
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated and submitted for approval.",
      data: product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

// Delete Seller Product
export const deleteSellerProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await productService.deleteSellerProduct(
      req.params.id as string,
      req.user!.id
    );

    if (!result || result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found or cannot be deleted.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};
