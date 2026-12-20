
import { ObjectId } from "mongodb";
import { randomUUID } from "crypto";

import { getDB } from "../../config/db.js";
import { getStripe } from "../../config/stripe.js";

import type { IOrder } from "../orders/order.interface.js";
import type { IProduct } from "../products/product.interface.js";
import type { ICheckoutItem } from "./payment.interface.js";

interface IBuyer {
    id: string;
    name: string;
    email: string;
}

const ORDER_COLLECTION = "orders";
const PRODUCT_COLLECTION = "products";

const COMMISSION_RATE = 0.10;

const isDuplicateKeyError = (error: unknown): boolean => {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
    );
};

// Check whether two carts contain exactly the same products and quantities
const isSameCart = (
    existingOrder: IOrder,
    requestedItems: ICheckoutItem[]
): boolean => {
    if (existingOrder.items.length !== requestedItems.length) {
        return false;
    }

    return requestedItems.every((requestedItem) => {
        const existingItem = existingOrder.items.find(
            (item) =>
                item.productId.toString() === requestedItem.productId
        );

        return (
            existingItem !== undefined &&
            existingItem.quantity === requestedItem.quantity
        );
    });
};

// Resume an existing Stripe Checkout Session
const resumeExistingCheckout = async (
    existingOrder: IOrder,
    requestedItems: ICheckoutItem[]
) => {
    const db = getDB();
    const stripe = getStripe();

    if (!isSameCart(existingOrder, requestedItems)) {
        throw new Error(
            "You already have an active checkout for one or more products. Please complete it first."
        );
    }

    // Stripe session may still be creating
    if (!existingOrder.stripeSessionId) {
        throw new Error(
            "Your checkout is being prepared. Please try again shortly."
        );
    }

    const session = await stripe.checkout.sessions.retrieve(
        existingOrder.stripeSessionId
    );

    // Existing session is still active
    if (session.status === "open" && session.url) {
        return {
            orderId: existingOrder.orderId,
            sessionId: session.id,
            checkoutUrl: session.url,
            resumed: true,
        };
    }

    // Payment completed but webhook may not have updated MongoDB yet
    if (session.status === "complete") {
        if (session.payment_status === "paid") {
            const paymentIntentId =
                typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : session.payment_intent?.id;

            await db.collection<IOrder>(ORDER_COLLECTION).updateOne(
                {
                    _id: existingOrder._id,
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

            throw new Error(
                "Your payment is already completed. Please check My Orders."
            );
        }

        throw new Error(
            "Your payment is being processed. Please wait for confirmation."
        );
    }

    // Release expired checkout
    if (session.status === "expired") {
        await db.collection<IOrder>(ORDER_COLLECTION).updateOne(
            {
                _id: existingOrder._id,
                paymentStatus: "pending",
            },
            {
                $set: {
                    paymentStatus: "cancelled",
                    updatedAt: new Date(),
                },
            }
        );

        return null;
    }

    throw new Error(
        "Unable to verify your existing checkout. Please try again later."
    );
};

export const createCheckoutSession = async (
    items: ICheckoutItem[],
    buyer: IBuyer
) => {
    if (!items || items.length === 0) {
        throw new Error("Your cart is empty.");
    }

    const db = getDB();
    const stripe = getStripe();

    // Validate product IDs and quantities
    for (const item of items) {
        if (!ObjectId.isValid(item.productId)) {
            throw new Error("Invalid product ID.");
        }

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new Error("Invalid product quantity.");
        }
    }

    // Prevent duplicate product entries in the same cart
    const uniqueProductIdStrings = [
        ...new Set(items.map((item) => item.productId)),
    ];

    if (uniqueProductIdStrings.length !== items.length) {
        throw new Error("Your cart contains duplicate products.");
    }

    const productIds = uniqueProductIdStrings.map(
        (id) => new ObjectId(id)
    );

    // Check whether the buyer has already purchased any product
    const existingPaidOrder = await db
        .collection<IOrder>(ORDER_COLLECTION)
        .findOne({
            buyerId: buyer.id,
            paymentStatus: "paid",
            "items.productId": {
                $in: productIds,
            },
        });

    if (existingPaidOrder) {
        const purchasedProduct = existingPaidOrder.items.find(
            (orderItem) =>
                productIds.some(
                    (productId) =>
                        productId.toString() ===
                        orderItem.productId.toString()
                )
        );

        throw new Error(
            purchasedProduct
                ? `You have already purchased "${purchasedProduct.productName}".`
                : "You have already purchased one or more products in your cart."
        );
    }

    // Check for an existing pending checkout
    const existingPendingOrder = await db
        .collection<IOrder>(ORDER_COLLECTION)
        .findOne({
            buyerId: buyer.id,
            paymentStatus: "pending",
            "items.productId": {
                $in: productIds,
            },
        });

    if (existingPendingOrder) {
        const resumed = await resumeExistingCheckout(
            existingPendingOrder,
            items
        );

        if (resumed) {
            return resumed;
        }
    }

    // Get approved products from MongoDB
    const products = await db
        .collection<IProduct>(PRODUCT_COLLECTION)
        .find({
            _id: { $in: productIds },
            status: "approved",
        })
        .toArray();

    if (products.length !== productIds.length) {
        throw new Error("One or more products are unavailable.");
    }

    // Prepare order items using database prices
    const orderItems = items.map((item) => {
        const product = products.find(
            (p) => p._id?.toString() === item.productId
        );

        if (!product) {
            throw new Error("Product not found.");
        }

        const price =
            product.discountPrice ?? product.regularPrice;

        if (!Number.isFinite(price) || price <= 0) {
            throw new Error("Invalid product price.");
        }

        return {
            productId: product._id!,
            sellerId: product.sellerId,
            productName: product.name,
            thumbnailImage: product.thumbnailImage,
            price,
            quantity: item.quantity,
        };
    });

    // Calculate total amount
    const subtotal = orderItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const commission = Number(
        (subtotal * COMMISSION_RATE).toFixed(2)
    );

    const totalAmount = Number(subtotal.toFixed(2));

    const orderId = `PM-${randomUUID()}`;

    const order: IOrder = {
        orderId,
        buyerId: buyer.id,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        items: orderItems,
        subtotal,
        commission,
        totalAmount,
        paymentMethod: "stripe",
        paymentStatus: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    // Insert pending order with duplicate protection
    let orderResult;

    try {
        orderResult = await db
            .collection<IOrder>(ORDER_COLLECTION)
            .insertOne(order);
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            // Another request may have created the pending order
            const concurrentOrder = await db
                .collection<IOrder>(ORDER_COLLECTION)
                .findOne({
                    buyerId: buyer.id,
                    paymentStatus: "pending",
                    "items.productId": {
                        $in: productIds,
                    },
                });

            if (concurrentOrder) {
                const resumed = await resumeExistingCheckout(
                    concurrentOrder,
                    items
                );

                if (resumed) {
                    return resumed;
                }
            }

            throw new Error(
                "You already have an active checkout for one or more products. Please try again shortly."
            );
        }

        throw error;
    }

    try {
        const clientUrl =
            process.env.CLIENT_URL || "http://localhost:3000";

        // Create Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            mode: "payment",

            customer_email: buyer.email,

            line_items: orderItems.map((item) => ({
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: item.productName,
                    },
                    unit_amount: Math.round(item.price * 100),
                },
                quantity: item.quantity,
            })),

            metadata: {
                orderId: orderResult.insertedId.toString(),
                buyerId: buyer.id,
            },

            success_url:
                `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url:
                `${clientUrl}/checkout/cancel`,
        });

        // Save Stripe Session ID
        await db.collection<IOrder>(ORDER_COLLECTION).updateOne(
            {
                _id: orderResult.insertedId,
                paymentStatus: "pending",
            },
            {
                $set: {
                    stripeSessionId: session.id,
                    updatedAt: new Date(),
                },
            }
        );

        return {
            orderId,
            sessionId: session.id,
            checkoutUrl: session.url,
            resumed: false,
        };
    } catch (error) {
        // Remove pending order if Stripe session creation fails
        await db.collection<IOrder>(ORDER_COLLECTION).deleteOne({
            _id: orderResult.insertedId,
            paymentStatus: "pending",
        });

        throw error;
    }
};
