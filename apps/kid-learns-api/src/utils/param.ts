import type { Request } from "express";

/** Express 5 types `req.params` values as `string | string[]` — normalize for `:id` style routes */
export function param(req: Request, key: string): string {
  const raw = req.params[key];
  if (typeof raw === "string") return raw;
  if (Array.isArray(raw) && raw[0] !== undefined) return raw[0];
  throw new Error(`Missing route param: ${key}`);
}
