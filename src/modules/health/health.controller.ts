
import { type Request, type Response } from "express";

export const getHealth = (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "PixelMart API is running!",
    timestamp: new Date().toISOString(),
  });
};
