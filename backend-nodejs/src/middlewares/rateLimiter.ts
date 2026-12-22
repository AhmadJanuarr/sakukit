import {rateLimit} from "express-rate-limit";
import type { RequestHandler } from "express";
import type { AppConfig } from "../config/config.js";

export function createRateLimiterMiddleware(cfg: AppConfig): RequestHandler {
  return rateLimit({
    windowMs: cfg.server.rateLimitWindowMs,
    max: cfg.server.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      status: 429,
      message: "Terlalu banyak permintaan, coba lagi sebentar",
    },
  });
}
