import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Port 5174 so this runs next to the VitroStack app (5173). /api goes to the VitroStack FastAPI backend.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, proxy: { "/api": "http://127.0.0.1:8000" } },
});
