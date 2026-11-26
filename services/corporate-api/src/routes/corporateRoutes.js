import { Router } from "express";
import { asyncHandler } from "@bluecycle/server-core";
import {
  getCorporateProfile,
  updateCorporateProfile,
  createFootprintEntry,
  getReports,
  getDashboardData
} from "../controllers/corporateController.js";

const router = Router();

router.get("/dashboard", asyncHandler(getDashboardData));
router.get("/profile", asyncHandler(getCorporateProfile));
router.put("/profile", asyncHandler(updateCorporateProfile));
router.post("/footprint", asyncHandler(createFootprintEntry));
router.get("/reports", asyncHandler(getReports));

export default router;
