import { createEnv } from "@t3-oss/env-core";
import dotenv from "dotenv";
import { SignOptions } from "jsonwebtoken";
import { z } from "zod";

dotenv.config();

const rawEnv = createEnv({
  server: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().default(4000),
    APP_NAME: z.string().default("AdaptiveAI"),
    API_PREFIX: z.string().default("/api"),
    DB_HOST: z.string().default("localhost"),
    DB_PORT: z.coerce.number().default(5432),
    DB_NAME: z.string().default("adaptive_ai"),
    DB_USER: z.string().default("postgres"),
    DB_PASSWORD: z.string().default("postgres"),
    DB_DIALECT: z
      .enum(["postgres", "mysql", "sqlite", "mariadb", "mssql"])
      .default("postgres"),
    DB_LOGGING: z.coerce.boolean().default(false),
    DB_SSL: z.coerce.boolean().default(false),
    SSL_CRETIFICATE_PATH: z.string().optional(),
    JWT_SECRET: z.string().default("change_me"),
    JWT_EXPIRES_IN: z.string().default("1d"),
    OPENAI_API_KEY: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});

export const env = {
  nodeEnv: rawEnv.NODE_ENV,
  port: rawEnv.PORT,
  appName: rawEnv.APP_NAME,
  apiPrefix: rawEnv.API_PREFIX,

  db: {
    host: rawEnv.DB_HOST,
    port: rawEnv.DB_PORT,
    name: rawEnv.DB_NAME,
    user: rawEnv.DB_USER,
    password: rawEnv.DB_PASSWORD,
    dialect: rawEnv.DB_DIALECT,
    logging: rawEnv.DB_LOGGING,
    sslEnabled: rawEnv.DB_SSL,
    sslCaPath: rawEnv.SSL_CRETIFICATE_PATH ?? "",
  },

  jwt: {
    secret: rawEnv.JWT_SECRET,
    expiresIn: rawEnv.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  },

  ai: {
    openaiApiKey: rawEnv.OPENAI_API_KEY ?? "",
    geminiApiKey: rawEnv.GEMINI_API_KEY ?? "",
  },
};

export type Env = typeof env;
