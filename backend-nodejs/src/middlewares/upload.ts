import multer from "multer";
import type { RequestHandler } from "express";
import { sanitizeFilename } from "../utils/storage.js";

export function createUploadMiddleware(uploadDir: string, maxFileSize: number): RequestHandler {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      cb(null, sanitizeFilename(file.originalname));
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: maxFileSize,
      files: 1,
    },
  }).single("file");
}
