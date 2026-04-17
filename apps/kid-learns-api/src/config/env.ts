import { createEnv } from "@t3-oss/env-core";
import dotenv from "dotenv";
import { SignOptions } from "jsonwebtoken";
import { z } from "zod";

dotenv.config();

const boolFromString = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return defaultValue;
      const normalized = v.trim().toLowerCase();
      if (["true", "1", "yes", "on"].includes(normalized)) return true;
      if (["false", "0", "no", "off"].includes(normalized)) return false;
      return defaultValue;
    });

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
    DB_LOGGING: boolFromString(false),
    DB_SSL: boolFromString(false),
    DB_SYNC: boolFromString(false),
    SSL_CRETIFICATE_PATH: z.string().optional(),
    DB_SSL_CERTIFICATE_PATH: z.string().optional(),
    JWT_SECRET: z.string().default("change_me"),
    JWT_EXPIRES_IN: z.string().default("1d"),
    OPENAI_API_KEY: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    CORS_ORIGIN: z.string().optional(),
    UPLOAD_DIR: z.string().default("uploads"),
    PUBLIC_BASE_URL: z.string().default("http://localhost:4000"),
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
    sslCaPath:
      rawEnv.DB_SSL_CERTIFICATE_PATH ?? rawEnv.SSL_CRETIFICATE_PATH ?? "",
    sync: rawEnv.DB_SYNC,
  },

  jwt: {
    secret: rawEnv.JWT_SECRET,
    expiresIn: rawEnv.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  },

  ai: {
    openaiApiKey: rawEnv.OPENAI_API_KEY ?? "",
    geminiApiKey: rawEnv.GEMINI_API_KEY ?? "",
  },

  corsOrigin: rawEnv.CORS_ORIGIN,
  uploadDir: rawEnv.UPLOAD_DIR,
  publicBaseUrl: rawEnv.PUBLIC_BASE_URL,
};

export type Env = typeof env;
