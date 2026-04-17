import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

type ViteImportMeta = ImportMeta & { env?: Record<string, string | undefined> };

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_API_URL: z.string().url().default("http://localhost:4000/api"),
  },
  runtimeEnv: (import.meta as ViteImportMeta).env ?? {},
  emptyStringAsUndefined: true,
});

export type ClientEnv = typeof env;
