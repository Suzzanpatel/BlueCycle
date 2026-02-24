import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import ngoRoutes from "./routes/ngoRoutes.js";
import Project from "./models/Project.js";
import Volunteer from "./models/Volunteer.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5004;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5177,http://127.0.0.1:5177,http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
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
  res.status(200).json({ ok: true, service: "Ocean NGO API" });
});

app.use("/api/ngo", ngoRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

async function seedData() {
  const projectCount = await Project.countDocuments();

  if (projectCount === 0) {
    const projects = await Project.insertMany([
      {
        projectName: "Pacific Coastline Recovery",
        description: "Monthly cleanup and waste segregation with local communities.",
        location: "California",
        cleanupDate: new Date("2026-03-12"),
        plasticRemovalGoalKg: 12000,
        requiredVolunteers: 140,
        status: "active",
        funded: true,
        plasticCollectedKg: 3800
      },
      {
        projectName: "Mangrove Debris Action",
        description: "Removing trapped plastic in estuarine mangroves.",
        location: "Kerala",
        cleanupDate: new Date("2026-01-20"),
        plasticRemovalGoalKg: 7600,
        requiredVolunteers: 95,
        status: "completed",
        funded: true,
        plasticCollectedKg: 7100
      },
      {
        projectName: "Harbor Circular Cleanup",
        description: "Port cleanup with reuse and recycling audit support.",
        location: "Cape Town",
        cleanupDate: new Date("2026-04-16"),
        plasticRemovalGoalKg: 9800,
        requiredVolunteers: 110,
        status: "planning",
        funded: false,
        plasticCollectedKg: 900
      }
    ]);

    const volunteerCount = await Volunteer.countDocuments();
    if (volunteerCount === 0) {
      await Volunteer.insertMany([
        {
          name: "Mia Carter",
          email: "mia.carter@example.org",
          assignedProject: projects[0]._id,
          participationStatus: "active"
        },
        {
          name: "Rohan Menon",
          email: "rohan.menon@example.org",
          assignedProject: projects[1]._id,
          participationStatus: "active"
        },
        {
          name: "Elena Novak",
          email: "elena.novak@example.org",
          assignedProject: projects[2]._id,
          participationStatus: "pending"
        }
      ]);
    }
  }
}

async function startServer() {
  if (!MONGO_URI) {
    throw new Error("MONGO_URI is required in .env");
  }

  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected.");

  await seedData();

  app.listen(PORT, () => {
    console.log(`NGO API running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server start failed:", error.message);
  process.exit(1);
});
