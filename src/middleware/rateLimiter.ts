// src/middleware/rateLimiter.ts
import { Request, Response, NextFunction } from "express";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60 * 1000;      // 1 minute window
const MAX_REQUESTS = 20;          // max 20 requests per window

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  // Identify the client (IP is the simplest for Version 1)
  const key = req.ip || req.socket.remoteAddress || "unknown";

  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetTime) {
    // First request in this window (or window expired)
    store.set(key, {
      count: 1,
      resetTime: now + WINDOW_MS,
    });
    return next();
  }

  if (entry.count >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
    res.setHeader("Retry-After", retryAfter);
    return res.status(429).json({
      error: "Too many requests. Please try again later.",
      retryAfterSeconds: retryAfter,
    });
  }

  entry.count += 1;
  store.set(key, entry);
  next();
}