import { Router } from "express";
import { protect, optionalProtect, authorize } from "../auth/auth.middleware.js";
import { list, create, update } from "./category.controller.js";

const router = Router();

router.get("/", optionalProtect, list);
router.post("/", protect, authorize("admin"), create);
router.patch("/:id", protect, authorize("admin"), update);

export default router;
