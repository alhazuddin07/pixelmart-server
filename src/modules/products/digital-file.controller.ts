
import type { Request, Response } from "express";
import { Readable } from "stream";
import { randomUUID } from "crypto";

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
