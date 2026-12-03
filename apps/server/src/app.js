import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

const clientDistDir = path.resolve(
    fileURLToPath(new URL("../../client/dist", import.meta.url))
);
const clientIndexPath = path.join(clientDistDir, "index.html");

app.set("trust proxy", 1);

// Security
app.use(
    helmet({
        crossOriginEmbedderPolicy: false,
        crossOriginResourcePolicy: { policy: "cross-origin" },
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: [
                    "'self'",
                    "'unsafe-inline'",
                    "https://fonts.googleapis.com",
                ],
                fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
                imgSrc: ["'self'", "data:", "blob:", "https:", "http:"],
                connectSrc: ["'self'", "https:", "http:"],
                upgradeInsecureRequests: null,
            },
        },
    })
);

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

// Root & favicon handlers for Render health probes and SPA hosting
if (fs.existsSync(clientIndexPath)) {
    app.use(
        express.static(clientDistDir, {
            index: "index.html",
            setHeaders: (res, filePath) => {
                if (filePath.endsWith(`${path.sep}index.html`)) {
                    res.setHeader("Cache-Control", "no-store");
                }
            },
        })
    );

    app.get("/favicon.ico", (_req, res) => res.sendStatus(204));

    app.get("*", (req, res, next) => {
        if (req.path === "/api" || req.path.startsWith("/api/")) {
            return next();
        }
        res.setHeader("Cache-Control", "no-store");
        return res.sendFile(clientIndexPath);
    });

    app.head("*", (req, res, next) => {
        if (req.path === "/api" || req.path.startsWith("/api/")) {
            return next();
        }
        return res.sendStatus(200);
    });
} else {
    app.head("/", (_req, res) => res.sendStatus(200));

    app.get("/", (_req, res) => {
        res.status(200).json({
            success: true,
            message: "MarketSphere API is running",
            health: "/api/health",
        });
    });

    app.get("/favicon.ico", (_req, res) => res.sendStatus(204));
}

// 404 handler (must come before global error handler)
app.use(notFoundMiddleware);

// Global error handler (keep last)
app.use(errorMiddleware);

export default app;
