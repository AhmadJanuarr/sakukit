import type { Request, Response } from "express";
import { Readable } from "node:stream";

export async function proxyImage(req: Request, res: Response): Promise<void> {
  const imageUrl = String(req.query.url ?? "").trim();
  if (!imageUrl) {
    res.status(400).send("URL is required");
    return;
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
        Referer: "https://www.instagram.com/",
      },
    });

    if (!response.body) {
      res.status(502).send("Failed to fetch image");
      return;
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");

    const nodeStream = Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]);
    nodeStream.pipe(res);
  } catch {
    if (!res.headersSent) {
      res.status(500).send("Failed to fetch image");
    }
  }
}
