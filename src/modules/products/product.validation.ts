
import { ObjectId } from "mongodb";

interface ProductInput {
  name?: string;
  categoryId?: string;
  shortDescription?: string;
  fullDescription?: string;
  regularPrice?: number;
  discountPrice?: number;
  tags?: string[];
  fileType?: string;
  fileSize?: number;
  thumbnailImage?: string;
  previewImages?: string[];
  digitalFile?: {
    storageKey?: string;
    originalName?: string;
    mimeType?: string;
    size?: number;
  };
}

export const validateProductInput = (data: ProductInput) => {
  const errors: string[] = [];

  if (!data.name?.trim()) {
    errors.push("Product name is required.");
  }

  if (!data.categoryId || !ObjectId.isValid(data.categoryId)) {
    errors.push("A valid category is required.");
  }

  if (!data.shortDescription?.trim()) {
    errors.push("Short description is required.");
  }

  if (!data.fullDescription?.trim()) {
    errors.push("Full description is required.");
  }

  if (
    typeof data.regularPrice !== "number" ||
    !Number.isFinite(data.regularPrice) ||
    data.regularPrice <= 0
  ) {
    errors.push("Regular price must be greater than zero.");
  }

  if (
    data.discountPrice !== undefined &&
    (
      typeof data.discountPrice !== "number" ||
      !Number.isFinite(data.discountPrice) ||
      data.discountPrice <= 0 ||
      data.discountPrice >= (data.regularPrice ?? 0)
    )
  ) {
    errors.push("Discount price must be less than regular price.");
  }

  if (!data.thumbnailImage?.trim()) {
    errors.push("Thumbnail image is required.");
  }

  if (!Array.isArray(data.previewImages)) {
    errors.push("Preview images must be an array.");
  }

  if (!data.fileType?.trim()) {
    errors.push("File type is required.");
  }

  if (typeof data.fileSize !== "number" || data.fileSize <= 0) {
    errors.push("Valid file size is required.");
  }

  if (!Array.isArray(data.tags)) {
    errors.push("Tags must be an array.");
  }

  // Private Digital File Validation
  if (
    !data.digitalFile ||
    typeof data.digitalFile !== "object"
  ) {
    errors.push("Digital product file is required.");
  } else {
    if (!data.digitalFile.storageKey?.trim()) {
      errors.push("Digital file storage key is required.");
    }

    if (!data.digitalFile.originalName?.trim()) {
      errors.push("Digital file name is required.");
    }

    if (!data.digitalFile.mimeType?.trim()) {
      errors.push("Digital file MIME type is required.");
    }

    if (
      typeof data.digitalFile.size !== "number" ||
      data.digitalFile.size <= 0
    ) {
      errors.push("Valid digital file size is required.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
