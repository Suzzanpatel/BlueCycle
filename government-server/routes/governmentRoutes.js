import { Router } from "express";
import {
  getGovernmentDashboard,
  getCompliance,
  getPollutionMap,
  getReports,
  getProfile,
  updateProfile
} from "../controllers/governmentController.js";

const router = Router();

router.get("/dashboard", getGovernmentDashboard);
router.get("/compliance", getCompliance);
router.get("/pollution-map", getPollutionMap);
router.get("/reports", getReports);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);

export default router;
