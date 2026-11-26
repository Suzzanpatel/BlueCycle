import { createApp, startService } from "@bluecycle/server-core";
import corporateRoutes from "./routes/corporateRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import seed from "./seed.js";

const SERVICE = "corporate-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5176", "http://127.0.0.1:5176"]
});

app.use("/api/corporate", corporateRoutes);
app.use("/api/projects", projectRoutes);

startService(app, { serviceName: SERVICE, defaultPort: 5003, seed });
