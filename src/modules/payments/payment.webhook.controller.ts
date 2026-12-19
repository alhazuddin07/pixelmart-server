
import type { Request, Response } from "express";
import type Stripe from "stripe";
import { ObjectId } from "mongodb";

import { getDB } from "../../config/db.js";
import { getStripe } from "../../config/stripe.js";
import type { IOrder } from "../orders/order.interface.js";

const ORDER_COLLECTION = "orders";

export const handleStripeWebhook = async (
    req: Request,
    res: Response
) => {
    const signature = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || typeof signature !== "string" || !webhookSecret) {
        return res.status(400).json({
            success: false,
            message: "Missing Stripe webhook signature or secret.",
        });
    }

    let event: Stripe.Event;

    try {
        event = getStripe().webhooks.constructEvent(
            req.body,
            signature,
            webhookSecret
        );
    } catch (error) {
        console.error("Stripe signature verification failed:", error);

        return res.status(400).json({
            success: false,
            message: "Invalid Stripe webhook signature.",
        });
    }

    try {
        const db = getDB();
        const orders = db.collection<IOrder>(ORDER_COLLECTION);

        if (
            event.type === "checkout.session.completed" ||
            event.type === "checkout.session.async_payment_succeeded"
        ) {
            const session = event.data.object as Stripe.Checkout.Session;

            if (session.payment_status !== "paid") {
                return res.status(200).json({
                    received: true,
                    message: "Payment is not completed yet.",
                });
            }

            const orderId = session.metadata?.orderId;

            if (!orderId || !ObjectId.isValid(orderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order reference.",
                });
            }

            const paymentIntentId =
                typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : session.payment_intent?.id;

            await orders.updateOne(
                {
                    _id: new ObjectId(orderId),
                    stripeSessionId: session.id,
                    paymentStatus: "pending",
                },
                {
                    $set: {
                        paymentStatus: "paid",
                        transactionId: paymentIntentId,
                        paymentIntentId,
                        updatedAt: new Date(),
                    },
                }
            );
        }

        if (event.type === "checkout.session.expired") {
            const session = event.data.object as Stripe.Checkout.Session;
            const orderId = session.metadata?.orderId;

            if (orderId && ObjectId.isValid(orderId)) {
                await orders.updateOne(
                    {
                        _id: new ObjectId(orderId),
                        stripeSessionId: session.id,
                        paymentStatus: "pending",
                    },
                    {
                        $set: {
                            paymentStatus: "cancelled",
                            updatedAt: new Date(),
                        },
                    }
                );
            }
        }

        return res.status(200).json({
            received: true,
        });
    } catch (error) {
        console.error("Stripe webhook processing failed:", error);

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed.",
        });
    }
};
