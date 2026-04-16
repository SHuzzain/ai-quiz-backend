import app from "./app";
import { env } from "./config/env.js";
import { initDatabase } from "./database";
import { logger } from "./config/logger";

const startServer = async () => {
  await initDatabase();
  app.listen(env.port, () => {
    logger.info(`Server running on port ${env.port}`);
  });
};

startServer().catch((error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});
