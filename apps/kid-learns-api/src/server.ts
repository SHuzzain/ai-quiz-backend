import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { mountKidLearnsApi } from "./mount";
import { initDatabase } from "./database/index";
import { errorMiddleware } from "./middlewares/error.middleware";

async function startServer() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin ? env.corsOrigin.split(",") : true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", app: env.appName });
  });

  mountKidLearnsApi(app);

  app.use(errorMiddleware);

  await initDatabase();

  app.listen(env.port, () => {
    logger.info(`${env.appName} listening on http://localhost:${env.port}`);
    logger.info(`API prefix: ${env.apiPrefix}`);
  });
}

startServer().catch((err) => {
  logger.error("Failed to start server", err);
  process.exit(1);
});
