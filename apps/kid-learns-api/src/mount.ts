import type { Express } from "express";
import express from "express";
import path from "node:path";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index";
import { env } from "./config/env";
import { rateLimitMiddleware } from "./middlewares/rateLimit.middleware";

export function mountKidLearnsApi(app: Express) {
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(morgan("dev"));
  app.use(rateLimitMiddleware);
  app.use("/uploads", express.static(path.resolve(process.cwd(), env.uploadDir)));
  app.use(env.apiPrefix, routes);
}
