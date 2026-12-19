import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { AppConfig } from "../config/config.js";

function normalizeFormat(format: string): "jpeg" | "png" | "webp" {
  const lower = format.toLowerCase();
  return lower === "jpg" || lower === "jpeg" ? "jpeg" : (lower as "png" | "webp");
}

function formatExtension(format: string): string {
  const lower = format.toLowerCase();
  return lower === "jpeg" ? "jpg" : lower;
}

export async function processImageConversion(
  cfg: AppConfig,
  sourcePath: string,
  targetFormat: string,
): Promise<string> {
  await fs.mkdir(cfg.storage.processedDir, { recursive: true });
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const ext = formatExtension(targetFormat);
  const outputPath = path.join(cfg.storage.processedDir, `${baseName}.${ext}`);

  const pipeline = sharp(sourcePath).rotate();
  const sharpFormat = normalizeFormat(targetFormat);

  if (sharpFormat === "jpeg") {
    await pipeline.jpeg({ quality: cfg.image.defaultQuality }).toFile(outputPath);
  } else if (sharpFormat === "png") {
    await pipeline.png({ compressionLevel: 9 }).toFile(outputPath);
  } else {
    await pipeline.webp({ quality: cfg.image.defaultQuality }).toFile(outputPath);
  }

  return outputPath;
}

export async function processImageCompression(
  cfg: AppConfig,
  sourcePath: string,
  quality: number,
): Promise<{ outputPath: string; usedOriginal: boolean }> {
  await fs.mkdir(cfg.storage.compressedDir, { recursive: true });
  const metadata = await sharp(sourcePath).metadata();
  const format = metadata.format ?? "jpeg";
  const ext = formatExtension(format);
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const outputPath = path.join(cfg.storage.compressedDir, `${baseName}_compressed.${ext}`);

  const pipeline = sharp(sourcePath).rotate();
  if (format === "png") {
    await pipeline.png({ quality, compressionLevel: 9, palette: true }).toFile(outputPath);
  } else if (format === "webp") {
    await pipeline.webp({ quality }).toFile(outputPath);
  } else {
    await pipeline.jpeg({ quality, mozjpeg: true }).toFile(outputPath);
  }

  const [origStat, compStat] = await Promise.all([fs.stat(sourcePath), fs.stat(outputPath)]);
  if (compStat.size >= origStat.size) {
    await fs.rm(outputPath, { force: true });
    return { outputPath: sourcePath, usedOriginal: true };
  }

  return { outputPath, usedOriginal: false };
}

export async function processImageResize(
  cfg: AppConfig,
  sourcePath: string,
  width: number,
  height: number,
): Promise<string> {
  await fs.mkdir(cfg.storage.resizedDir, { recursive: true });
  const metadata = await sharp(sourcePath).metadata();
  const format = metadata.format ?? "jpeg";
  const ext = formatExtension(format);
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const outputPath = path.join(
    cfg.storage.resizedDir,
    `${baseName}_resized_${width}x${height}.${ext}`,
  );

  const pipeline = sharp(sourcePath)
    .rotate()
    .resize(width, height, { fit: "cover", position: "center" });

  if (format === "png") {
    await pipeline.png().toFile(outputPath);
  } else if (format === "webp") {
    await pipeline.webp({ quality: 90 }).toFile(outputPath);
  } else {
    await pipeline.jpeg({ quality: 90 }).toFile(outputPath);
  }

  return outputPath;
}
