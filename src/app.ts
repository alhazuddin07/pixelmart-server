
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { connectDB } from "./config/db.js";

import { auth } from "./lib/auth.js";
import apiRoutes from "./routes/index.js";
import { handleStripeWebhook } from "./modules/payments/payment.webhook.controller.js";

const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
    })
);

// Ensure MongoDB connection before handling API requests
app.use(async (_req, _res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// Better Auth
app.all("/api/auth/*splat", toNodeHandler(auth));

// Stripe Webhook - Must be before express.json()
app.post(
    "/api/v1/payments/webhook",
    express.raw({ type: "application/json" }),
    handleStripeWebhook
);

// JSON Middleware
app.use(express.json());

// API Routes
app.use("/api/v1", apiRoutes);

export default app;
