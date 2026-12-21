
import type { Request, Response } from "express";
import { Readable } from "stream";
import { randomUUID } from "crypto";
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

import cloudinary from "../../config/cloudinary.js";

// Upload Digital Product File
export const uploadDigitalFile = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a digital product file.",
      });
    }

    const sellerId = req.user!.id;
    const file = req.file;

    const extension = file.originalname.includes(".")
      ? file.originalname.substring(
        file.originalname.lastIndexOf(".")
      )
      : "";

    const publicId = `${randomUUID()}${extension}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        folder: `pixelmart/digital-products/${sellerId}`,
        public_id: publicId,
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);

          return res.status(500).json({
            success: false,
            message: "Digital file upload failed.",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Digital file uploaded successfully.",
          data: {
            storageKey: result.public_id,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: result.bytes,
          },
        });
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  } catch (error) {
    console.error("Digital file upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload digital file.",
    });
  }
};


// Secure Digital Product File Download
export const downloadDigitalFile = async (
  req: Request,
  res: Response
) => {
  try {
    const productId = req.params.productId as string;
    const buyerId = req.user!.id;

    // Validate Product ID
    if (!ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const db = getDB();

    // Find the purchased product
    const product = await db.collection("products").findOne({
      _id: new ObjectId(productId),
    });

    if (!product || !product.digitalFile) {
      return res.status(404).json({
        success: false,
        message: "Digital product file not found.",
      });
    }

    // Verify the buyer has a successful paid order
    const paidOrder = await db.collection("orders").findOne({
      buyerId,
      paymentStatus: "paid",
      items: {
        $elemMatch: {
          productId: new ObjectId(productId),
        },
      },
    });

    if (!paidOrder) {
      return res.status(403).json({
        success: false,
        message: "You have not purchased this product.",
      });
    }

    const digitalFile = product.digitalFile;

    // Verify the file belongs to this product's seller folder
    const expectedFolder =
      `pixelmart/digital-products/${product.sellerId}/`;

    if (
      typeof digitalFile.storageKey !== "string" ||
      !digitalFile.storageKey.startsWith(expectedFolder)
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid digital file storage reference.",
      });
    }

    // Get original file extension
    const extension = digitalFile.originalName
      .split(".")
      .pop()
      ?.toLowerCase();

    if (!extension || extension === digitalFile.originalName.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Invalid digital file format.",
      });
    }

    // Generate a temporary signed download URL (5 minutes)
    const downloadUrl = cloudinary.utils.private_download_url(
      digitalFile.storageKey,
      extension,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: true,
      }
    );

    // Save Download Access History
    await db.collection("downloadHistory").insertOne({
      buyerId,
      productId: new ObjectId(productId),
      productName: product.name,
      thumbnailImage: product.thumbnailImage,
      accessedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Download link generated successfully.",
      data: {
        downloadUrl,
        expiresIn: 300,
      },
    });
  } catch (error) {
    console.error("Digital file download error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate download link.",
    });
  }
};

// Get Buyer's Recent Download History
export const getBuyerDownloadHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const buyerId = req.user!.id;
    const db = getDB();

    const downloadHistory = await db
      .collection("downloadHistory")
      .find({ buyerId })
      .sort({ accessedAt: -1 })
      .limit(5)
      .toArray();

    return res.status(200).json({
      success: true,
      message: "Download history retrieved successfully.",
      data: downloadHistory,
    });
  } catch (error) {
    console.error("Get Download History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve download history.",
    });
  }
};
