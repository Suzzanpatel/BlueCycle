import { createApp, startService } from "@bluecycle/server-core";
import governmentRoutes from "./routes/governmentRoutes.js";
import seed from "./seed.js";

const SERVICE = "government-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5178", "http://127.0.0.1:5178"]
});

app.use("/api/government", governmentRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5005, seed });
