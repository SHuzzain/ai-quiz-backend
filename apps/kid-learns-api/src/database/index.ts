import "./models/index";
import { sequelize } from "../config/db";
import { logger } from "../config/logger";
import { env } from "../config/env";

export const initDatabase = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    if (env.nodeEnv === "development" && env.db.sync) {
      logger.warn("DB_SYNC=true: running sequelize.sync({ alter: true })");
      await sequelize.sync({ alter: true });
    }
    logger.info("Database connected");
  } catch (error) {
    logger.error("Database connection failed", error);
    throw error;
  }
};
