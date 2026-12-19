
import type { Request, Response } from "express";
import * as paymentService from "./payment.service.js";
import type { ICheckoutRequest } from "./payment.interface.js";

export const createCheckout = async (
    req: Request,
    res: Response
) => {
    try {
        const { items } = req.body as ICheckoutRequest;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty.",
            });
        }

        const buyer = {
            id: req.user!.id,
            name: req.user!.name,
            email: req.user!.email,
        };

        const result = await paymentService.createCheckoutSession(
            items,
            buyer
        );

        return res.status(201).json({
            success: true,
            message: "Checkout session created successfully.",
            data: result,
        });
    } catch (error) {
        console.error("Checkout error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Failed to create checkout session.";

        return res.status(400).json({
            success: false,
            message,
        });
    }
};
