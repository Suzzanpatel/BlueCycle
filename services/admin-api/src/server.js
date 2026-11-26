import { createApp, startService } from "@bluecycle/server-core";
import { connectExternalDatabases } from "./config/connections.js";
import adminRoutes from "./routes/adminRoutes.js";
import seed from "./seed.js";

const SERVICE = "admin-api";

const app = createApp({
  serviceName: SERVICE,
  defaultOrigins: ["http://localhost:5180", "http://127.0.0.1:5180"]
});

app.use("/api/admin", adminRoutes);

startService(app, {
  serviceName: SERVICE,
  defaultPort: 5007,
  seed: async () => {
    await connectExternalDatabases();
    await seed();
  }
});
