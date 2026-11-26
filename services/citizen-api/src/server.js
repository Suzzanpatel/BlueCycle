import express from "express";
import { createApp, startService } from "@bluecycle/server-core";
import { UPLOAD_DIR } from "./config/paths.js";
import citizenRoutes from "./routes/citizenRoutes.js";
import seed from "./seed.js";

const SERVICE = "citizen-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5179", "http://127.0.0.1:5179"]
});

// Uploaded pollution photos are served from /uploads/<filename>.
app.use("/uploads", express.static(UPLOAD_DIR));
app.use("/api", citizenRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5006, seed });
