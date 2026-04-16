import { Request, Response, NextFunction } from 'express';

const requestCounts = new Map<string, { count: number; lastReset: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 120;

export const rateLimitMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = requestCounts.get(ip) ?? { count: 0, lastReset: now };

  if (now - entry.lastReset > WINDOW_MS) {
    entry.count = 0;
    entry.lastReset = now;
  }

  entry.count += 1;
  requestCounts.set(ip, entry);

  if (entry.count > MAX_REQUESTS) {
    return res.status(429).json({ success: false, message: 'Too many requests' });
  }

  return next();
};
