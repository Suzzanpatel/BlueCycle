import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import corporateRoutes from "./routes/corporateRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import Project from "./models/Project.js";
import Report from "./models/Report.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"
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
  res.status(200).json({ ok: true, service: "Ocean Corporate API" });
});

app.use("/api/corporate", corporateRoutes);
app.use("/api/projects", projectRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

async function seedData() {
  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    await Project.insertMany([
      {
        projectName: "Bali Coastal Recovery 2026",
        ngoName: "BlueOcean NGO",
        location: "Bali, Indonesia",
        plasticRemovalGoalKg: 120000
      },
      {
        projectName: "Lagos Lagoon Cleanup",
        ngoName: "GreenTide Foundation",
        location: "Lagos, Nigeria",
        plasticRemovalGoalKg: 90000
      },
      {
        projectName: "Rio Bay Restoration",
        ngoName: "MarineCare Network",
        location: "Rio de Janeiro, Brazil",
        plasticRemovalGoalKg: 76000
      }
    ]);
  }

  const reportCount = await Report.countDocuments();
  if (reportCount === 0) {
    await Report.insertMany([
      {
        title: "Q1 ESG and Plastic Impact Report",
        period: "2026-Q1",
        esgScore: 78,
        plasticReducedKg: 9500,
        downloadUrl: "https://example.com/reports/q1-esg.pdf"
      },
      {
        title: "Q2 ESG and Plastic Impact Report",
        period: "2026-Q2",
        esgScore: 81,
        plasticReducedKg: 12000,
        downloadUrl: "https://example.com/reports/q2-esg.pdf"
      }
    ]);
  }
}

async function start() {
  if (!MONGO_URI) throw new Error("MONGO_URI is required in .env");

  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected.");

  await seedData();

  app.listen(PORT, () => {
    console.log(`Corporate API running at http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Server start failed:", error.message);
  process.exit(1);
});
