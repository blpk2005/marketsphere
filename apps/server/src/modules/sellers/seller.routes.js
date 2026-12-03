
import express from "express";
import { protect } from "../auth/auth.middleware.js";
import { apply, getMine } from "./seller.controller.js";

const router = express.Router();

router.post("/apply", protect, apply);
router.get("/me", protect, getMine);

export default router;
