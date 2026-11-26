import { Router } from "express";
import { asyncHandler } from "@bluecycle/server-core";
import { createContactMessage } from "../controllers/contactController.js";

const router = Router();

router.post("/", asyncHandler(createContactMessage));

export default router;
