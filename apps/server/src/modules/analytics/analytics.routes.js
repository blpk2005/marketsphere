
import { Router } from "express";
import { recordEvent } from "./analytics.controller.js";

const router = Router();

router.post("/events", recordEvent);


export default router;
