import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import productRoutes from "./modules/products/product.routes.js";
import sellerRoutes from "./modules/sellers/seller.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import wishlistRoutes from "./modules/wishlist/wishlist.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import sellerPortalRoutes from "./modules/sellers/seller-portal.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import uploadRoutes from "./modules/uploads/upload.routes.js";
import { csrfOriginGuard, getAllowedOrigins } from "./middleware/csrf.middleware.js";
import {
    notFoundMiddleware,
    errorMiddleware,
} from "./middleware/error.middleware.js";

const app = express();

app.set("trust proxy", 1);

// Security
app.use(helmet());

// CORS
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const allowedOrigins = getAllowedOrigins();
            if (allowedOrigins.includes(origin.replace(/\/$/, ""))) {
                return callback(null, true);
            }
            const err = new Error("Origin not allowed by CORS");
            err.status = 403;
            return callback(err);
        },
        credentials: true,
    })
);

// Request logging
if (process.env.NODE_ENV !== "production") {
    app.use(morgan("dev"));
}

// Body parsing and cookies MUST come before routes
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Origin / Fetch-Metadata CSRF guard for cookie-authenticated mutations
app.use(csrfOriginGuard);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MarketSphere API is running",
        timestamp: new Date().toISOString(),
    });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/seller", sellerPortalRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/uploads", uploadRoutes);

// 404 handler (must come before global error handler)
app.use(notFoundMiddleware);

// Global error handler (keep last)
app.use(errorMiddleware);

export default app;
