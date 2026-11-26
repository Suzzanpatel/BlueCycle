import { Router } from "express";
import { asyncHandler } from "@bluecycle/server-core";
import {
  getGovernmentDashboard,
  getCompliance,
  getPollutionMap,
  getReports,
  getProfile,
  updateProfile
} from "../controllers/governmentController.js";

const router = Router();

router.get("/dashboard", asyncHandler(getGovernmentDashboard));
router.get("/compliance", asyncHandler(getCompliance));
router.get("/pollution-map", asyncHandler(getPollutionMap));
router.get("/reports", asyncHandler(getReports));
router.get("/profile", asyncHandler(getProfile));
router.put("/profile", asyncHandler(updateProfile));

export default router;
