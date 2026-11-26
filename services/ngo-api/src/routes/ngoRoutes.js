import { Router } from "express";
import { asyncHandler, validateObjectId } from "@bluecycle/server-core";
import {
  getNgoDashboard,
  createNgoProject,
  getNgoProjects,
  updateNgoProject,
  deleteNgoProject,
  getNgoVolunteers,
  getNgoProfile,
  updateNgoProfile
} from "../controllers/ngoController.js";

const router = Router();

router.get("/dashboard", asyncHandler(getNgoDashboard));
router.get("/projects", asyncHandler(getNgoProjects));
router.post("/projects", asyncHandler(createNgoProject));
router.put("/projects/:id", validateObjectId("id"), asyncHandler(updateNgoProject));
router.delete("/projects/:id", validateObjectId("id"), asyncHandler(deleteNgoProject));
router.get("/volunteers", asyncHandler(getNgoVolunteers));
router.get("/profile", asyncHandler(getNgoProfile));
router.put("/profile", asyncHandler(updateNgoProfile));

export default router;
