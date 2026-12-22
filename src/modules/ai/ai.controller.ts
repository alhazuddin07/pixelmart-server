
import { type Request, type Response } from "express";
import { askGemini } from "./ai.service.js";

export const askAI = async (req: Request, res: Response) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message.",
      });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters.",
      });
    }

    const reply = await askGemini(message.trim());

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      data: {
        reply,
      },
    });
  } catch (error) {
    console.error("Ask AI Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI assistant is temporarily unavailable. Please try again.",
    });
  }
};
