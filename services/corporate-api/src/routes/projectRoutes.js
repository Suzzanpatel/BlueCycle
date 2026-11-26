import { Router } from "express";
import { asyncHandler, validateObjectId } from "@bluecycle/server-core";
import { fundProject, getProjects } from "../controllers/projectController.js";

const router = Router();

router.get("/", asyncHandler(getProjects));
router.post("/:id/fund", validateObjectId("id"), asyncHandler(fundProject));

export default router;
