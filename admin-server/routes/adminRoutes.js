import { Router } from "express";
import requireAdmin from "../middleware/adminAuth.js";
import {
  getAdminDashboard,
  getUsers,
  updateUser,
  deleteUser,
  getProjects,
  updateProject,
  deleteProject,
  getReports
} from "../controllers/adminController.js";

const router = Router();

router.use(requireAdmin);

router.get("/dashboard", getAdminDashboard);
router.get("/users", getUsers);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/projects", getProjects);
router.put("/projects/:id", updateProject);
router.delete("/projects/:id", deleteProject);
router.get("/reports", getReports);

export default router;
