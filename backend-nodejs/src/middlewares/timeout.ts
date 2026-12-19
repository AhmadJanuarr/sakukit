import type { NextFunction, Request, Response } from "express";

export function createTimeoutMiddleware(defaultTimeoutMs: number, documentTimeoutMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const isDocumentRoute = req.path.startsWith("/api/v1/document/");
    const timeoutMs = isDocumentRoute ? documentTimeoutMs : defaultTimeoutMs;

    const timer = setTimeout(() => {
      if (!res.headersSent) {
        res.status(504).json({
          status: 504,
          message: "Waktu tunggu melebihi batas, silakan coba lagi",
        });
      }
    }, timeoutMs);

    res.on("finish", () => clearTimeout(timer));
    res.on("close", () => clearTimeout(timer));
    next();
  };
}
