import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import citizenRoutes from "./routes/citizenRoutes.js";
import CleanupEvent from "./models/CleanupEvent.js";
import Achievement from "./models/Achievement.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5006;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5179,http://127.0.0.1:5179,http://localhost:5173,http://127.0.0.1:5173"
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true, service: "Ocean Citizen API" });
});

app.use("/api", citizenRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

async function seedData() {
  const eventCount = await CleanupEvent.countDocuments();
  if (eventCount === 0) {
    await CleanupEvent.insertMany([
      {
        eventName: "Pacific Beach Cleanup Sprint",
        location: "San Diego",
        date: new Date("2026-03-10"),
        organizer: "Ocean Guardian NGO",
        contributionKg: 14
      },
      {
        eventName: "Harbor Plastic Recovery Day",
        location: "Los Angeles",
        date: new Date("2026-03-20"),
        organizer: "BlueTide Volunteers",
        contributionKg: 11
      },
      {
        eventName: "Coastal Community Sweep",
        location: "Santa Barbara",
        date: new Date("2026-04-05"),
        organizer: "Marine Future Network",
        contributionKg: 8
      }
    ]);
  }

  const achievementCount = await Achievement.countDocuments();
  if (achievementCount === 0) {
    await Achievement.insertMany([
      { title: "First Reporter", description: "Submitted your first pollution report", threshold: 1 },
      { title: "Cleanup Starter", description: "Joined your first cleanup event", threshold: 1 },
      { title: "Impact Contributor", description: "Contributed 25kg cleanup effort", threshold: 25 }
    ]);
  }
}

async function start() {
  if (!MONGO_URI) throw new Error("MONGO_URI is required in .env");

  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected.");

  await seedData();

  app.listen(PORT, () => {
    console.log(`Citizen API running at http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Server start failed:", error.message);
  process.exit(1);
});
