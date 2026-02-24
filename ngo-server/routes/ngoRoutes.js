import { Router } from "express";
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

router.get("/dashboard", getNgoDashboard);
router.post("/projects", createNgoProject);
router.get("/projects", getNgoProjects);
router.put("/projects/:id", updateNgoProject);
router.delete("/projects/:id", deleteNgoProject);
router.get("/volunteers", getNgoVolunteers);
router.get("/profile", getNgoProfile);
router.put("/profile", updateNgoProfile);

export default router;
