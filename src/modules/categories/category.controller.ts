
import type { Request, Response } from "express";
import * as categoryService from "./category.service.js";

// Create Category (Admin)
export const createCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, slug, description, image } = req.body;

    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Category name and slug are required.",
      });
    }

    const category = await categoryService.createCategory({
      name,
      slug,
      description,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
};

// Get Active Categories (Public)
export const getActiveCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await categoryService.getActiveCategories();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get active categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve categories.",
    });
  }
};

// Get All Categories (Admin)
export const getAllCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await categoryService.getAllCategories();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get all categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve categories.",
    });
  }
};

// Get Category By ID (Admin)
export const getCategoryById = async (
  req: Request,
  res: Response
) => {
  try {
    const category = await categoryService.getCategoryById(
      req.params.id as string
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error("Get category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve category.",
    });
  }
};

// Update Category (Admin)
export const updateCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const category = await categoryService.updateCategory(
      req.params.id as string,
      req.body
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update category.",
    });
  }
};

// Delete Category (Admin)
export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await categoryService.deleteCategory(
      req.params.id as string
    );

    if (!result || result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category.",
    });
  }
};
