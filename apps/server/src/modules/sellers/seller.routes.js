
import express from "express";
import { protect, authorize } from "../auth/auth.middleware.js";
import { apply, getMine, listPlans, updateMine } from "./seller.controller.js";

const router = express.Router();

router.get("/plans", protect, listPlans);
router.post("/apply", protect, apply);
router.get("/me", protect, getMine);
router.patch("/me", protect, authorize("seller"), updateMine);

export default router;
