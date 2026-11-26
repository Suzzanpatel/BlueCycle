import { Router } from "express";
import { asyncHandler } from "@bluecycle/server-core";
import { login, signup } from "../controllers/authController.js";

const router = Router();

router.post("/signup", asyncHandler(signup));
router.post("/login", asyncHandler(login));

export default router;
