
import express from "express";
import { protect, authorize } from "../auth/auth.middleware.js";

import {
    checkout,
    mine,
    getById,
} from "./order.controller.js";

const router = express.Router();

router.use(protect, authorize("buyer"));

router.post("/checkout", checkout);
router.get("/my-orders", mine);
router.get("/:id", getById);

export default router;
