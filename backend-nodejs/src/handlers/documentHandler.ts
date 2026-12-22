import fs from "node:fs/promises";
import path from "node:path";
import type { Request, Response } from "express";
import type { AppConfig } from "../config/config.js";
import {
  convertOfficeToPdf,
  convertPdfToOffice,
  type PdfToOfficeMode,
} from "../services/documentService.js";
import type { ConcurrencyLimiter } from "../utils/concurrency.js";
import { sendDownloadFile, sendJson } from "../utils/response.js";
import { validateOfficeFile, validatePdfFile } from "../utils/validation.js";

function replaceExt(originalName: string, targetExt: string): string {
  const base = path.basename(originalName, path.extname(originalName));
  return `${base}${targetExt}`;
}

export function createDocumentHandler(cfg: AppConfig, limiter: ConcurrencyLimiter) {
  const wordToPdf = async (req: Request, res: Response): Promise<void> => {
    const release = limiter.tryAcquire();
    if (!release) {
      if (req.file?.path) await fs.rm(req.file.path, { force: true }).catch(() => undefined);
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const uploadedPath = req.file?.path;
    let jobDir = "";
    try {
      if (!req.file || !uploadedPath) {
        sendJson(res, 400, { status: 400, message: "File wajib diupload" });
        return;
      }

      await validateOfficeFile(
        uploadedPath,
        req.file.originalname,
        cfg.document.allowedOfficeExtensions,
      );

      const result = await convertOfficeToPdf(cfg, uploadedPath);
      jobDir = result.jobDir;
      await fs.rm(uploadedPath, { force: true }).catch(() => undefined);

      sendDownloadFile(res, result.outputPath, {
        downloadName: replaceExt(req.file.originalname, ".pdf"),
        cleanupPaths: [jobDir],
      });
    } catch (error) {
      if (uploadedPath) await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      if (jobDir) await fs.rm(jobDir, { recursive: true, force: true }).catch(() => undefined);

      const message = error instanceof Error ? error.message : "Gagal mengonversi dokumen ke PDF";
      const isBadInput =
        message.includes("Ekstensi file") || message.includes("tidak valid");
      sendJson(res, isBadInput ? 400 : 500, {
        status: isBadInput ? 400 : 500,
        message: isBadInput ? message : "Gagal mengonversi dokumen ke PDF",
        error: message,
      });
    } finally {
      release();
    }
  };

  const handlePdfToOffice = async (
    req: Request,
    res: Response,
    mode: PdfToOfficeMode,
    targetExt: string,
  ): Promise<void> => {
    const release = limiter.tryAcquire();
    if (!release) {
      if (req.file?.path) await fs.rm(req.file.path, { force: true }).catch(() => undefined);
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const uploadedPath = req.file?.path;
    let jobDir = "";
    try {
      if (!req.file || !uploadedPath) {
        sendJson(res, 400, { status: 400, message: "File PDF wajib diupload" });
        return;
      }

      await validatePdfFile(uploadedPath, req.file.originalname);

      const result = await convertPdfToOffice(cfg, uploadedPath, mode);
      jobDir = result.jobDir;
      await fs.rm(uploadedPath, { force: true }).catch(() => undefined);

      sendDownloadFile(res, result.outputPath, {
        downloadName: replaceExt(req.file.originalname, targetExt),
        cleanupPaths: [jobDir],
      });
    } catch (error) {
      if (uploadedPath) await fs.rm(uploadedPath, { force: true }).catch(() => undefined);
      if (jobDir) await fs.rm(jobDir, { recursive: true, force: true }).catch(() => undefined);

      const message = error instanceof Error ? error.message : "Gagal mengonversi PDF";
      const isBadInput =
        message.includes("Ekstensi file") || message.includes("bukan dokumen PDF");
      sendJson(res, isBadInput ? 400 : 500, {
        status: isBadInput ? 400 : 500,
        message: isBadInput ? message : "Gagal mengonversi dokumen PDF",
        error: message,
      });
    } finally {
      release();
    }
  };

  const pdfToWord = (req: Request, res: Response): Promise<void> =>
    handlePdfToOffice(req, res, "pdf-to-word", ".docx");

  const pdfToPowerpoint = (req: Request, res: Response): Promise<void> =>
    handlePdfToOffice(req, res, "pdf-to-powerpoint", ".pptx");

  const pdfToExcel = (req: Request, res: Response): Promise<void> =>
    handlePdfToOffice(req, res, "pdf-to-excel", ".xlsx");

  return {
    wordToPdf,
    pdfToWord,
    pdfToPowerpoint,
    pdfToExcel,
  };
}
