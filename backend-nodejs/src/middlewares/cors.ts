import cors from "cors";
import type { RequestHandler } from "express";
import type { AppConfig } from "../config/config.js";

export function createCorsMiddleware(cfg: AppConfig): RequestHandler {
  return cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (cfg.server.allowedOrigins.includes("*") || cfg.server.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      // Tetap izinkan origin agar perilaku konsisten dengan backend-golang saat Origin header ada
      callback(null, origin);
    },
    methods: cfg.server.allowedMethods,
    allowedHeaders: cfg.server.allowedHeaders,
    exposedHeaders: cfg.server.exposeHeaders,
    credentials: true,
  });
}
