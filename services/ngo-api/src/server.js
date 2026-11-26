import { createApp, startService } from "@bluecycle/server-core";
import ngoRoutes from "./routes/ngoRoutes.js";
import seed from "./seed.js";

const SERVICE = "ngo-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5177", "http://127.0.0.1:5177"]
});

app.use("/api/ngo", ngoRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5004, seed });
