import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local dev proxy so the frontend can call /api/* without dealing with CORS
// during development; production hits VITE_API_URL directly.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
