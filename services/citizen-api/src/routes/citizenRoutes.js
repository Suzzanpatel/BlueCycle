import { Router } from "express";
import multer from "multer";
import path from "path";
import { asyncHandler, validateObjectId } from "@bluecycle/server-core";
import { UPLOAD_DIR } from "../config/paths.js";
import {
  getCitizenDashboard,
  createPollutionReport,
  getImpact,
  getProfile,
  updateProfile,
  getEvents,
  joinEvent
} from "../controllers/citizenController.js";

const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename(req, file, cb) {
      const ext = path.extname(file.originalname || "").toLowerCase();
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    const error = new Error("Only image uploads are allowed.");
    error.isUploadError = true;
    return cb(error);
  }
});

router.get("/citizen/dashboard", asyncHandler(getCitizenDashboard));
router.post("/citizen/report", upload.single("image"), asyncHandler(createPollutionReport));
router.get("/citizen/impact", asyncHandler(getImpact));
router.get("/citizen/profile", asyncHandler(getProfile));
router.put("/citizen/profile", asyncHandler(updateProfile));
router.get("/events", asyncHandler(getEvents));
router.post("/events/join/:eventId", validateObjectId("eventId"), asyncHandler(joinEvent));

export default router;
