import { Router } from "express";
import rateLimit from "express-rate-limit";
import { optionalProtect } from "../auth/auth.middleware.js";
import { recordEvent } from "./analytics.controller.js";

const router = Router();

const analyticsLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many analytics events. Please slow down.",
    },
});

router.post("/events", analyticsLimiter, optionalProtect, recordEvent);

export default router;
