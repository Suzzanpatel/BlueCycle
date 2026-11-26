import { createApp, startService } from "@bluecycle/server-core";
import contactRoutes from "./routes/contactRoutes.js";

const SERVICE = "landing-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5173", "http://127.0.0.1:5173"]
});

app.use("/api/contact", contactRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5001 });
