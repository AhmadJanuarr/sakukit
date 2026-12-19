import fs from "node:fs/promises";
import type { Request, Response } from "express";
import type { AppConfig } from "../config/config.js";
import {
  processImageCompression,
  processImageConversion,
  processImageResize,
} from "../services/imageService.js";
import type { ConcurrencyLimiter } from "../utils/concurrency.js";
import { sendDownloadFile, sendJson } from "../utils/response.js";
import { validateImageFile } from "../utils/validation.js";

export class ImageHandler {
  constructor(
    private readonly cfg: AppConfig,
    private readonly limiter: ConcurrencyLimiter,
  ) {}

  convertImage = async (req: Request, res: Response): Promise<void> => {
    const release = this.limiter.tryAcquire();
    if (!release) {
      if (req.file?.path) await fs.rm(req.file.path, { force: true }).catch(() => undefined);
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const uploadedPath = req.file?.path;
    try {
      const targetFormat = String(req.body?.format ?? "").trim().toLowerCase();
      if (!targetFormat || !this.cfg.image.allowedFormats.includes(targetFormat)) {
        sendJson(res, 400, {
          status: 400,
          message: "Format target tidak valid atau tidak didukung (gunakan: jpg, jpeg, png, webp)",
        });
        return;
      }

      if (!req.file || !uploadedPath) {
        sendJson(res, 400, { status: 400, message: "File tidak ditemukan atau tidak valid" });
        return;
      }

      await validateImageFile(uploadedPath);
      const resultPath = await processImageConversion(this.cfg, uploadedPath, targetFormat);
      await fs.rm(uploadedPath, { force: true }).catch(() => undefined);

      sendDownloadFile(res, resultPath, { cleanupPaths: [resultPath] });
    } catch (error) {
      if (uploadedPath) await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      const message = error instanceof Error ? error.message : "Gagal mengonversi gambar";
      const status = message.includes("Tipe file tidak valid") ? 400 : 500;
      sendJson(res, status, {
        status,
        message: status === 400 ? message : "Gagal mengonversi gambar",
        error: message,
      });
    } finally {
      release();
    }
  };

  compressImage = async (req: Request, res: Response): Promise<void> => {
    const release = this.limiter.tryAcquire();
    if (!release) {
      if (req.file?.path) await fs.rm(req.file.path, { force: true }).catch(() => undefined);
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const uploadedPath = req.file?.path;
    try {
      if (!req.file || !uploadedPath) {
        sendJson(res, 400, { status: 400, message: "File tidak ditemukan atau tidak valid" });
        return;
      }

      await validateImageFile(uploadedPath);

      const rawQuality = String(req.body?.quality ?? "").trim() || String(this.cfg.image.defaultQuality);
      const quality = Number.parseInt(rawQuality, 10);
      if (Number.isNaN(quality)) {
        sendJson(res, 400, { status: 400, message: "Quality harus berupa angka" });
        return;
      }

      if (quality < this.cfg.image.minQuality || quality > this.cfg.image.maxQuality) {
        sendJson(res, 400, {
          status: 400,
          message: `Quality harus antara ${this.cfg.image.minQuality} dan ${this.cfg.image.maxQuality}`,
        });
        return;
      }

      const { outputPath, usedOriginal } = await processImageCompression(
        this.cfg,
        uploadedPath,
        quality,
      );

      if (!usedOriginal) {
        await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      }

      sendDownloadFile(res, outputPath, { cleanupPaths: [outputPath] });
    } catch (error) {
      if (uploadedPath) await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      const message = error instanceof Error ? error.message : "Gagal mengompres gambar";
      const status = message.includes("Tipe file tidak valid") ? 400 : 500;
      sendJson(res, status, {
        status,
        message: status === 400 ? message : "Gagal mengompres gambar",
        error: message,
      });
    } finally {
      release();
    }
  };

  resizeImage = async (req: Request, res: Response): Promise<void> => {
    const release = this.limiter.tryAcquire();
    if (!release) {
      if (req.file?.path) await fs.rm(req.file.path, { force: true }).catch(() => undefined);
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const uploadedPath = req.file?.path;
    try {
      if (!req.file || !uploadedPath) {
        sendJson(res, 400, { status: 400, message: "File wajib diupload" });
        return;
      }

      await validateImageFile(uploadedPath);

      const width = Number.parseInt(String(req.body?.width ?? ""), 10);
      const height = Number.parseInt(String(req.body?.height ?? ""), 10);
      if (Number.isNaN(width) || Number.isNaN(height) || width <= 0 || height <= 0) {
        sendJson(res, 400, { status: 400, message: "Width dan Height harus berupa angka positif" });
        return;
      }

      if (width > this.cfg.image.maxDimension || height > this.cfg.image.maxDimension) {
        sendJson(res, 400, {
          status: 400,
          message: `Width dan Height maksimal ${this.cfg.image.maxDimension} px`,
        });
        return;
      }

      const resultPath = await processImageResize(this.cfg, uploadedPath, width, height);
      await fs.rm(uploadedPath, { force: true }).catch(() => undefined);

      sendDownloadFile(res, resultPath, { cleanupPaths: [resultPath] });
    } catch (error) {
      if (uploadedPath) await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      const message = error instanceof Error ? error.message : "Gagal resize gambar";
      const status = message.includes("Tipe file tidak valid") ? 400 : 500;
      sendJson(res, status, {
        status,
        message: status === 400 ? message : "Gagal resize gambar",
        error: message,
      });
    } finally {
      release();
    }
  };
}
