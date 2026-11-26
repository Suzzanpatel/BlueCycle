import { Router } from "express";
import { asyncHandler, validateObjectId } from "@bluecycle/server-core";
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

router.get("/dashboard", asyncHandler(getAdminDashboard));
router.get("/users", asyncHandler(getUsers));
router.put("/users/:id", validateObjectId("id"), asyncHandler(updateUser));
router.delete("/users/:id", validateObjectId("id"), asyncHandler(deleteUser));
router.get("/projects", asyncHandler(getProjects));
router.put("/projects/:id", validateObjectId("id"), asyncHandler(updateProject));
router.delete("/projects/:id", validateObjectId("id"), asyncHandler(deleteProject));
router.get("/reports", asyncHandler(getReports));

export default router;
