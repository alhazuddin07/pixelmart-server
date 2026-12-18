
import type { Request, Response } from "express";
import { ObjectId } from "mongodb";

import * as productService from "./product.service.js";
import { validateProductInput } from "./product.validation.js";
import { getDB } from "../../config/db.js";

// Create Product
export const createProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = validateProductInput(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
        errors: validation.errors,
      });
    }

    const categoryId = new ObjectId(req.body.categoryId);

    const category = await getDB()
      .collection("categories")
      .findOne({
        _id: categoryId,
        isActive: true,
      });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Selected category is unavailable.",
      });
    }

    const product = await productService.createProduct({
      ...req.body,
      categoryId,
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
    const existingProduct =
      await productService.getSellerProductById(
        req.params.id as string,
        req.user!.id
      );

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Validate merged data so partial updates are supported
    const mergedData = {
      ...existingProduct,
      ...req.body,
      categoryId:
        req.body.categoryId ?? existingProduct.categoryId.toString(),
    };

    const validation = validateProductInput(mergedData);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
        errors: validation.errors,
      });
    }

    const categoryId = new ObjectId(mergedData.categoryId);

    const category = await getDB()
      .collection("categories")
      .findOne({
        _id: categoryId,
        isActive: true,
      });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Selected category is unavailable.",
      });
    }

    const updateData = {
      ...req.body,
      categoryId,
    };

    const product = await productService.updateSellerProduct(
      req.params.id as string,
      req.user!.id,
      updateData
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product could not be updated.",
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
