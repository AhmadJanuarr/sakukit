import { spawn } from "node:child_process";
import type { Request, Response } from "express";
import {
  buildYtdlpBaseArgs,
  getPlatformFromUrl,
  getYtdlpExecutable,
  processGetInfo,
} from "../services/downloaderService.js";
import type { ConcurrencyLimiter } from "../utils/concurrency.js";
import { sendJson } from "../utils/response.js";

function isSafeExtension(ext: string): boolean {
  return /^[a-z0-9]{1,10}$/.test(ext);
}

export function createDownloaderHandler(limiter: ConcurrencyLimiter) {
  const downloaderGetInfo = async (req: Request, res: Response): Promise<void> => {
    const release = limiter.tryAcquire();
    if (!release) {
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const controller = new AbortController();
    req.on("close", () => controller.abort());

    try {
      const inputURL = String(req.body?.inputURL ?? req.query?.inputURL ?? "").trim();

      if (inputURL.includes("/photo/")) {
        sendJson(res, 400, {
          status: 400,
          message: "Maaf, untuk saat ini format tiktok berupa slide foto belum mendukung",
        });
        return;
      }

      if (!inputURL) {
        sendJson(res, 400, {
          status: 400,
          message: "inputURL tidak boleh kosong atau tidak valid",
        });
        return;
      }

      const info = await processGetInfo(inputURL, controller.signal);
      sendJson(res, 200, {
        status: 200,
        message: "Informasi video berhasil diambil",
        data: { info },
      });
    } catch (error) {
      const errStr = error instanceof Error ? error.message : String(error);
      let statusCode = 500;
      let msg = "Gagal mengambil informasi video, silakan coba lagi";

      if (errStr.includes("AbortError") || errStr.includes("aborted")) {
        statusCode = 504;
        msg = "Waktu tunggu melebihi batas, silakan coba lagi";
      } else if (errStr.includes("Sign in to confirm") || errStr.includes("Log in for access")) {
        statusCode = 429;
        msg = "Akses dibatasi oleh platform sumber. Pastikan proxy/cookies aktif atau coba lagi nanti";
      }

      if (!res.headersSent) {
        sendJson(res, statusCode, { status: statusCode, message: msg, error: errStr });
      }
    } finally {
      release();
    }
  };

  const downloader = (req: Request, res: Response): void => {
    const release = limiter.tryAcquire();
    if (!release) {
      sendJson(res, 503, { status: 503, message: "Server sibuk, coba lagi sebentar" });
      return;
    }

    const inputURL = String(req.query.inputURL ?? "").trim();
    const formatID = String(req.query.format_id ?? "").trim();
    const extension = String(req.query.ext ?? "")
      .trim()
      .replace(/^\./, "")
      .toLowerCase();
    const fileSizeStr = String(req.query.fileSize ?? "").trim();

    if (!inputURL || !formatID || !isSafeExtension(extension)) {
      release();
      sendJson(res, 400, {
        status: 400,
        message: "Input, format, atau ekstensi file tidak valid",
      });
      return;
    }

    const fileName = `media_download.${extension}`;
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    if (fileSizeStr && fileSizeStr !== "0") {
      const parsedSize = Number.parseInt(fileSizeStr, 10);
      if (Number.isFinite(parsedSize) && parsedSize > 0) {
        res.setHeader("Content-Length", String(parsedSize));
      }
    }

    const platform = getPlatformFromUrl(inputURL);
    const args = [
      ...buildYtdlpBaseArgs(platform),
      "-f",
      formatID,
      "-o",
      "-",
      "--no-playlist",
      "--concurrent-fragments",
      "5",
      "--postprocessor-args",
      "ffmpeg:-movflags frag_keyframe+empty_moov+default_base_moof",
      inputURL,
    ];

    const child = spawn(getYtdlpExecutable(), args);
    let stderrLog = "";

    child.stderr.on("data", (chunk: Buffer) => {
      stderrLog += chunk.toString();
    });

    child.stdout.pipe(res);

    const cleanup = () => {
      if (!child.killed) {
        child.kill("SIGTERM");
      }
      release();
    };

    req.on("close", cleanup);

    child.on("error", (err) => {
      console.error("[STREAM ERROR]", err);
      if (!res.headersSent) {
        sendJson(res, 500, { status: 500, message: "Gagal memulai stream", error: err.message });
      } else {
        res.end();
      }
      release();
    });

    child.on("close", (code) => {
      if (code !== 0) {
        console.error(`[DOWNLOAD ERROR LOG] exit=${code} stderr=${stderrLog}`);
      }
      if (!res.writableEnded) {
        res.end();
      }
      release();
    });
  };

  return {
    downloaderGetInfo,
    downloader,
  };
}
