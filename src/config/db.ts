import fs from "fs";
import path from "path";
import { Sequelize } from "sequelize";
import { env } from "./env";

const resolveSslCa = (): string | undefined => {
  if (!env.db.sslCaPath) {
    return undefined;
  }

  const caPath = path.isAbsolute(env.db.sslCaPath)
    ? env.db.sslCaPath
    : path.resolve(process.cwd(), env.db.sslCaPath);

  if (!fs.existsSync(caPath)) {
    return undefined;
  }

  return fs.readFileSync(caPath, "utf8");
};

const sslCa = resolveSslCa();
const sslEnabled = env.nodeEnv === "production" || env.db.sslEnabled;
const sslOptions = sslEnabled
  ? {
      require: true,
      rejectUnauthorized: Boolean(sslCa),
      ca: sslCa,
    }
  : undefined;

export const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: env.db.dialect,
    logging: env.db.logging,
    typeValidation: true,
    ssl: sslEnabled,
    dialectOptions: sslOptions ? { ssl: sslOptions } : undefined,
  },
);
