import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";

dotenv.config({
    path: fileURLToPath(new URL("../.env", import.meta.url)),
});

const REQUIRED_ENV_VARS = ["MONGO_URI", "JWT_SECRET"];

const validateEnv = () => {
    const missing = REQUIRED_ENV_VARS.filter((name) => !process.env[name]);
    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(", ")}`
        );
    }
};

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    validateEnv();
    await connectDB();

    const server = app.listen(PORT, () => {
        console.log(`MarketSphere API running on port ${PORT}`);
    });

    const shutdown = async (signal) => {
        console.log(`${signal} received. Shutting down gracefully...`);
        server.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
};

startServer().catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
});
