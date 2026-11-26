import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Each app has a fixed port because the matching API only allows this origin (CORS).
export default defineConfig({
  plugins: [react()],
  server: { port: 5179, strictPort: true },
  preview: { port: 5179, strictPort: true }
});
