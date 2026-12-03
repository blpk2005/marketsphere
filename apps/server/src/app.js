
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
import authRoutes from "./modules/auth/auth.routes.js";


const app = express();

// Security
app.use(helmet());

// CORS
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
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

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MarketSphere API is running",
        timestamp: new Date().toISOString(),
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/seller", sellerPortalRoutes);
app.use("/api/analytics", analyticsRoutes);


// Global error handler (keep last)
app.use((err, req, res, next) => {
    console.error(err);

    res.status(err.status || 500).json({
        success: false,
        message:
            process.env.NODE_ENV === "production"
                ? "Internal server error"
                : err.message,
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

export default app;
