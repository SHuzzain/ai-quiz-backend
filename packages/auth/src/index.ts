import { env } from "@backend/env/server";
import { betterAuth } from "better-auth";
import { Pool } from "pg";

const pool = new Pool({ connectionString: env.DATABASE_URL });

export const auth = betterAuth({
  basePath: "/api/ba",
  database: pool,
  emailAndPassword: { enabled: true },
  trustedOrigins: [env.CORS_ORIGIN],
});
