import express, { type NextFunction, type Request, type Response, type Router } from "express";
import multer from "multer";
import type { AppConfig } from "../config/config.js";
import { createDocumentHandler } from "../handlers/documentHandler.js";
import { createDownloaderHandler } from "../handlers/downloaderHandler.js";
import { createImageHandler } from "../handlers/imageHandler.js";
import { proxyImage } from "../handlers/proxyHandler.js";
import { createUploadMiddleware } from "../middlewares/upload.js";
import { createConcurrencyLimiter } from "../utils/concurrency.js";
import { sendJson } from "../utils/response.js";
import { loginHandler, logoutHandler, meHandler } from "../handlers/authHandler.js";

export function createRouter(cfg: AppConfig): Router {
  const router = express.Router();
  const limiter = createConcurrencyLimiter(cfg.server.maxGlobalConcurrent);

  const imageHandler = createImageHandler(cfg, limiter);
  const downloaderHandler = createDownloaderHandler(limiter);
  const documentHandler = createDocumentHandler(cfg, limiter);

  const imageUpload = createUploadMiddleware(cfg.storage.uploadDir, cfg.image.maxFileSize);
  const docUpload = createUploadMiddleware(cfg.storage.uploadDir, cfg.document.maxFileSize);
  const formParser = multer().none();

  // Image routes
  router.post("/image/convert", imageUpload, imageHandler.convertImage);
  router.post("/image/compress-image", imageUpload, imageHandler.compressImage);
  router.post("/image/resize-image", imageUpload, imageHandler.resizeImage);

  // Downloader & Proxy routes
  router.post("/downloader/info", formParser, downloaderHandler.downloaderGetInfo);
  router.get("/downloader/download", downloaderHandler.downloader);
  router.get("/proxy/image", proxyImage);

  // Document conversion routes
  router.post("/document/word-to-pdf", docUpload, documentHandler.wordToPdf);
  router.post("/document/pdf-to-word", docUpload, documentHandler.pdfToWord);
  router.post("/document/pdf-to-powerpoint", docUpload, documentHandler.pdfToPowerpoint);
  router.post("/document/pdf-to-excel", docUpload, documentHandler.pdfToExcel);

  // Authentication
  router.post("/auth/login",loginHandler)
  router.post("/auth/logout", logoutHandler)
  router.get("/auth/me",meHandler)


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
