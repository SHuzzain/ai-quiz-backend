import { env } from "@backend/env/server";
import { Sequelize } from "sequelize-typescript";
import fs from "fs";

export const sequelize = new Sequelize({
  dialect: "postgres",
  username: env.DATABASE_USERNAME,
  password: env.DATABASE_PASSWORD,
  host: env.DATABASE_HOST,
  port: env.DATABASE_PORT,
  logging: false,
  models: [__dirname + "/models/**/*.ts"],
  ssl: env.DB_SSL === "true",
  dialectOptions: {
    ssl: {
      ca: fs.readFileSync(env.DB_SSL_CERTIFICATE_PATH, "utf8"),
    },
  },
});

export const initializeDatabase = async () => {
  await sequelize.authenticate();
  await sequelize.sync();
  return sequelize;
};

export const db = sequelize;
