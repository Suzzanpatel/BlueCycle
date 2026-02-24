import { Router } from "express";
import {
  getCorporateProfile,
  updateCorporateProfile,
  createFootprintEntry,
  getReports,
  getDashboardData
} from "../controllers/corporateController.js";

const router = Router();

router.get("/profile", getCorporateProfile);
router.put("/profile", updateCorporateProfile);
router.post("/footprint", createFootprintEntry);
router.get("/reports", getReports);
router.get("/dashboard", getDashboardData);

export default router;
