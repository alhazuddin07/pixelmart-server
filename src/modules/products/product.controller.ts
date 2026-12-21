
import type { Request, Response } from "express";
import { ObjectId } from "mongodb";

import * as productService from "./product.service.js";
import { validateProductInput } from "./product.validation.js";
import { getDB } from "../../config/db.js";
import type { IApprovedProductsQuery } from "./product.interface.js";

// Check Digital File Ownership
const isValidDigitalFile = (
  digitalFile: any,
  sellerId: string
): boolean => {
  const expectedFolder = `pixelmart/digital-products/${sellerId}/`;

  return (
    digitalFile &&
    typeof digitalFile.storageKey === "string" &&
    digitalFile.storageKey.startsWith(expectedFolder) &&
    typeof digitalFile.originalName === "string" &&
    digitalFile.originalName.trim().length > 0 &&
    typeof digitalFile.mimeType === "string" &&
    digitalFile.mimeType.trim().length > 0 &&
    typeof digitalFile.size === "number" &&
    Number.isFinite(digitalFile.size) &&
    digitalFile.size > 0
  );
};

// Create Product
export const createProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const sellerId = req.user!.id;
    const digitalFile = req.body.digitalFile;

    // Verify Digital File Ownership
    if (!isValidDigitalFile(digitalFile, sellerId)) {
      return res.status(403).json({
        success: false,
        message: "Invalid digital file or file ownership.",
      });
    }

    // Validate Product Input
    const validation = validateProductInput(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
        errors: validation.errors,
      });
    }

    const categoryId = new ObjectId(req.body.categoryId);

    // Check Active Category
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
      sellerId,
      digitalFile: {
        storageKey: digitalFile.storageKey,
        originalName: digitalFile.originalName,
        mimeType: digitalFile.mimeType,
        size: digitalFile.size,
      },
      fileSize: digitalFile.size,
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
    const sellerId = req.user!.id;

    // Find Existing Product
    const existingProduct =
      await productService.getSellerProductById(
        req.params.id as string,
        sellerId
      );

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Use New Digital File or Existing Digital File
    const digitalFile =
      req.body.digitalFile ?? existingProduct.digitalFile;

    // Verify Digital File Ownership
    if (!isValidDigitalFile(digitalFile, sellerId)) {
      return res.status(403).json({
        success: false,
        message: "Invalid digital file or file ownership.",
      });
    }

    // Validate Merged Data for Partial Updates
    const mergedData = {
      ...existingProduct,
      ...req.body,
      categoryId:
        req.body.categoryId ??
        existingProduct.categoryId.toString(),
      discountPrice:
        req.body.discountPrice === null
          ? undefined
          : req.body.discountPrice ??
          existingProduct.discountPrice,
      digitalFile,
      fileSize: digitalFile.size,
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

    // Check Active Category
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
      digitalFile: {
        storageKey: digitalFile.storageKey,
        originalName: digitalFile.originalName,
        mimeType: digitalFile.mimeType,
        size: digitalFile.size,
      },
      fileSize: digitalFile.size,
    };

    const product = await productService.updateSellerProduct(
      req.params.id as string,
      sellerId,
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


// Get All Approved Products (Public)
export const getApprovedProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const query: IApprovedProductsQuery = {
      search: req.query.search as string,
      category: req.query.category as string,
      fileType: req.query.fileType as string,
      sort: req.query.sort as IApprovedProductsQuery["sort"],
      minPrice: req.query.minPrice
        ? Number(req.query.minPrice)
        : undefined,
      maxPrice: req.query.maxPrice
        ? Number(req.query.maxPrice)
        : undefined,
      rating: req.query.rating
        ? Number(req.query.rating)
        : undefined,
      page: req.query.page
        ? Number(req.query.page)
        : 1,
      limit: req.query.limit
        ? Number(req.query.limit)
        : 12,
    };

    const products = await productService.getApprovedProducts(query);

    return res.status(200).json({
      success: true,
      message: "Approved products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    console.error("Get approved products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};

// Get Trending Products (Public)
export const getTrendingProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await productService.getTrendingProducts();

    return res.status(200).json({
      success: true,
      message: "Trending products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    console.error("Get trending products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve trending products.",
    });
  }
};

// Get Single Approved Product (Public)
export const getApprovedProductById = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await productService.getApprovedProductById(
      req.params.id as string
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Get approved product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve product.",
    });
  }
};

