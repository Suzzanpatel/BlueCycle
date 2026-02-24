import { Router } from "express";
import multer from "multer";
import path from "path";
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

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, "uploads/");
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || "");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    return cb(new Error("Only image uploads are allowed."));
  }
});

router.get("/citizen/dashboard", getCitizenDashboard);
router.post("/citizen/report", upload.single("image"), createPollutionReport);
router.get("/events", getEvents);
router.post("/events/join/:eventId", joinEvent);
router.get("/citizen/impact", getImpact);
router.get("/citizen/profile", getProfile);
router.put("/citizen/profile", updateProfile);

export default router;
