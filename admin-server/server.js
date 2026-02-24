import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import adminRoutes from "./routes/adminRoutes.js";
import User from "./models/User.js";
import Project from "./models/Project.js";
import PollutionReport from "./models/PollutionReport.js";
import PlatformStats from "./models/PlatformStats.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5007;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5180,http://127.0.0.1:5180,http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((v) => v.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("CORS origin not allowed"));
    }
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true, service: "Ocean Admin API" });
});

app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

async function seedData() {
  if ((await User.countDocuments()) === 0) {
    await User.insertMany([
      { name: "Asha Corporate", email: "asha@corp.com", role: "Corporate", status: "active" },
      { name: "Nina NGO", email: "nina@ngo.com", role: "NGO", status: "active" },
      { name: "Cody Citizen", email: "cody@citizen.com", role: "Citizen", status: "active" },
      { name: "Gabe Gov", email: "gabe@gov.com", role: "Government", status: "inactive" },
      { name: "Admin One", email: "admin@ocean.com", role: "Admin", status: "active" }
    ]);
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      { projectName: "Coastal Sweep North", ngoName: "Blue Tide NGO", location: "California", status: "active", plasticCleanupGoalKg: 12000 },
      { projectName: "Harbor Recovery East", ngoName: "Marine Care", location: "New York", status: "planning", plasticCleanupGoalKg: 9000 },
      { projectName: "Bay Restoration", ngoName: "Ocean Shield", location: "Florida", status: "completed", plasticCleanupGoalKg: 15000 }
    ]);
  }

  if ((await PollutionReport.countDocuments()) === 0) {
    await PollutionReport.insertMany([
      { title: "San Pedro shoreline overflow", location: "California", severity: "High" },
      { title: "Harbor plastic accumulation", location: "New York", severity: "Moderate" },
      { title: "Mangrove litter concentration", location: "Florida", severity: "Critical" }
    ]);
  }

  if ((await PlatformStats.countDocuments()) === 0) {
    await PlatformStats.insertMany([
      { month: "Jan", userGrowthCount: 40, cleanupTrendValue: 12, pollutionTrendValue: 34 },
      { month: "Feb", userGrowthCount: 58, cleanupTrendValue: 18, pollutionTrendValue: 29 },
      { month: "Mar", userGrowthCount: 71, cleanupTrendValue: 24, pollutionTrendValue: 26 },
      { month: "Apr", userGrowthCount: 85, cleanupTrendValue: 31, pollutionTrendValue: 21 }
    ]);
  }
}

async function start() {
  if (!MONGO_URI) throw new Error("MONGO_URI is required in .env");

  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected.");

  await seedData();

  app.listen(PORT, () => {
    console.log(`Admin API running at http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Server start failed:", error.message);
  process.exit(1);
});
