import type { Response } from "express";
import fs from "node:fs";
import path from "node:path";

export function sendJson(res: Response, status: number, payload: Record<string, unknown>): void {
  res.status(status).json(payload);
}

export function sendDownloadFile(
  res: Response,
  filePath: string,
  options?: { downloadName?: string; cleanupPaths?: string[] },
): void {
  const fileName = options?.downloadName ?? path.basename(filePath);
  const cleanup = () => {
    for (const p of options?.cleanupPaths ?? []) {
      fs.promises.rm(p, { recursive: true, force: true }).catch(() => undefined);
    }
  };

  res.download(filePath, fileName, (err) => {
    cleanup();
    if (err && !res.headersSent) {
      sendJson(res, 500, {
        status: 500,
        message: "Gagal mengirim file hasil",
        error: err.message,
      });
    }
  });
}
