import "dotenv/config";
import { createApp } from "./app.js";
import prisma from "./lib/prisma.js";

const PORT = process.env.PORT || 5000;
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`AthleteAI API listening on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});

// Graceful shutdown: close DB connections and stop accepting new
// connections before the process exits (important for container restarts).
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
