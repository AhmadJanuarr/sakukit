import dotenv from "dotenv";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { loadConfig } from "./src/config/config.js";
import { startStorageCleanup } from "./src/jobs/storageCleanup.js";
import { createCorsMiddleware } from "./src/middlewares/cors.js";
import { loggerMiddleware } from "./src/middlewares/logger.js";
import { createRateLimiterMiddleware } from "./src/middlewares/rateLimiter.js";
import { createTimeoutMiddleware } from "./src/middlewares/timeout.js";
import { createRouter } from "./src/routes/router.js";
import { ensureStorageDirs } from "./src/utils/storage.js";
import cookieParser from "cookie-parser"
dotenv.config();

async function writeCookiesFromEnv(): Promise<void> {
  const youtubeCookies = process.env.YOUTUBE_COOKIE_DATA;
  if (youtubeCookies) {
    await fs.writeFile(path.resolve(process.cwd(), "youtube_cookies.txt"), youtubeCookies, "utf8");
  }

  const instagramCookies = process.env.INSTAGRAM_COOKIE_DATA;
  if (instagramCookies) {
    await fs.writeFile(path.resolve(process.cwd(), "ig-cookies.txt"), instagramCookies, "utf8");
  }
}

async function bootstrap(): Promise<void> {
  await writeCookiesFromEnv();
  const cfg = loadConfig();

  await ensureStorageDirs([
    cfg.storage.tempDir,
    cfg.storage.uploadDir,
    cfg.storage.processedDir,
    cfg.storage.compressedDir,
    cfg.storage.resizedDir,
    cfg.storage.downloadsDir,
    cfg.storage.documentsDir,
  ]);

  startStorageCleanup(
    [
      cfg.storage.uploadDir,
      cfg.storage.processedDir,
      cfg.storage.compressedDir,
      cfg.storage.resizedDir,
      cfg.storage.downloadsDir,
      cfg.storage.documentsDir,
    ],
    cfg.worker.cleanupIntervalMs,
    cfg.worker.maxFileAgeMs,
  );

  const app = express();
  app.use(cookieParser())
  app.use(loggerMiddleware);
  app.use(createCorsMiddleware(cfg));
  app.use(createRateLimiterMiddleware(cfg));
  app.use(createTimeoutMiddleware(cfg.server.requestTimeoutMs, cfg.server.documentTimeoutMs));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(createRouter(cfg));

  app.listen(cfg.server.port, () => {
    console.log(`Server running on port: ${cfg.server.port}`);
  });
}

bootstrap().catch((err) => {
  console.error("Server gagal dijalankan:", err);
  process.exit(1);
});
