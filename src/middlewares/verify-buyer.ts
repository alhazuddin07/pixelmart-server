
import type { Request, Response, NextFunction } from "express";

export const verifyBuyer = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (req.user.role !== "buyer") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Buyer permission required.",
    });
  }

  next();
};
