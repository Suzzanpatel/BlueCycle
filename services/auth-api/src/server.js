import { createApp, startService } from "@bluecycle/server-core";
import authRoutes from "./routes/authRoutes.js";

const SERVICE = "auth-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5174", "http://127.0.0.1:5174"]
});

app.use("/api/auth", authRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5000 });
