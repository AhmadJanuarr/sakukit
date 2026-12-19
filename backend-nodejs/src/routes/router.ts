import express, { type NextFunction, type Request, type Response, type Router } from "express";
import multer from "multer";
import type { AppConfig } from "../config/config.js";
import { DocumentHandler } from "../handlers/documentHandler.js";
import { DownloaderHandler } from "../handlers/downloaderHandler.js";
import { ImageHandler } from "../handlers/imageHandler.js";
import { proxyImage } from "../handlers/proxyHandler.js";
import { createUploadMiddleware } from "../middlewares/upload.js";
import { ConcurrencyLimiter } from "../utils/concurrency.js";
import { sendJson } from "../utils/response.js";

export function createRouter(cfg: AppConfig): Router {
  const router = express.Router();
  const limiter = new ConcurrencyLimiter(cfg.server.maxGlobalConcurrent);

  const imageHandler = new ImageHandler(cfg, limiter);
  const downloaderHandler = new DownloaderHandler(limiter);
  const documentHandler = new DocumentHandler(cfg, limiter);

  const imageUpload = createUploadMiddleware(cfg.storage.uploadDir, cfg.image.maxFileSize);
  const docUpload = createUploadMiddleware(cfg.storage.uploadDir, cfg.document.maxFileSize);
  const formParser = multer().none();

  // Image routes
  router.post("/api/v1/image/convert", imageUpload, imageHandler.convertImage);
  router.post("/api/v1/image/compress-image", imageUpload, imageHandler.compressImage);
  router.post("/api/v1/image/resize-image", imageUpload, imageHandler.resizeImage);

  // Downloader & Proxy routes
  router.post("/api/v1/downloader/info", formParser, downloaderHandler.downloaderGetInfo);
  router.get("/api/v1/downloader/download", downloaderHandler.downloader);
  router.get("/api/v1/proxy/image", proxyImage);

  // Document conversion routes
  router.post("/api/v1/document/office-to-pdf", docUpload, documentHandler.officeToPdf);
  router.post("/api/v1/document/pdf-to-word", docUpload, documentHandler.pdfToWord);
  router.post("/api/v1/document/pdf-to-powerpoint", docUpload, documentHandler.pdfToPowerpoint);
  router.post("/api/v1/document/pdf-to-excel", docUpload, documentHandler.pdfToExcel);

  // Healthcheck
  router.get("/health", (_req, res) => {
    sendJson(res, 200, { status: 200, message: "OK" });
  });

  // Error handler untuk Multer & error tak terduga
  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        sendJson(res, 400, {
          status: 400,
          message: "Ukuran file melebihi batas maksimal yang diizinkan",
        });
        return;
      }
      sendJson(res, 400, { status: 400, message: err.message });
      return;
    }

    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal server";
    sendJson(res, 500, { status: 500, message });
  });

  return router;
}
