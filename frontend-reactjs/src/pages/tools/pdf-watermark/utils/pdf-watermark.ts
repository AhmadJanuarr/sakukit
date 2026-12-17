import { degrees, PDFDocument, type PDFImage, rgb, StandardFonts } from "pdf-lib";
import type { WatermarkConfig, WatermarkPdfResult, WatermarkPosition } from "../types";

export function sanitizeFileName(raw: string, fallback = "dokumen-watermark"): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\.pdf$/i, "");
  return cleaned || fallback;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return rgb(0.5, 0.5, 0.5);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

function computePosition(
  position: WatermarkPosition,
  pageWidth: number,
  pageHeight: number,
  itemWidth: number,
  itemHeight: number,
  margin = 32,
) {
  if (position === "top-left") return { x: margin, y: pageHeight - itemHeight - margin };
  if (position === "top-right") return { x: Math.max(margin, pageWidth - itemWidth - margin), y: pageHeight - itemHeight - margin };
  if (position === "bottom-left") return { x: margin, y: margin };
  if (position === "bottom-right") return { x: Math.max(margin, pageWidth - itemWidth - margin), y: margin };
  return { x: (pageWidth - itemWidth) / 2, y: (pageHeight - itemHeight) / 2 };
}

async function convertToPngBytes(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia");
    ctx.drawImage(bitmap, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Gagal mengonversi gambar ke PNG");
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bitmap.close();
  }
}

async function embedWatermarkImage(pdfDoc: PDFDocument, file: File): Promise<PDFImage> {
  const type = file.type.toLowerCase();
  if (type === "image/jpeg" || type === "image/jpg") {
    return pdfDoc.embedJpg(await file.arrayBuffer());
  }
  if (type === "image/png") {
    return pdfDoc.embedPng(await file.arrayBuffer());
  }
  return pdfDoc.embedPng(await convertToPngBytes(file));
}

export async function applyPdfWatermark(
  file: File,
  config: WatermarkConfig,
  outputName: string,
): Promise<WatermarkPdfResult> {
  if (config.type === "text" && !config.text.trim()) {
    return { success: false, error: "Teks watermark tidak boleh kosong." };
  }
  if (config.type === "image" && !config.imageFile) {
    return { success: false, error: "Pilih gambar watermark terlebih dahulu." };
  }

  try {
    const bytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes);
    const pages = pdfDoc.getPages();
    const opacity = Math.min(1, Math.max(0.05, config.opacity));

    if (config.type === "text") {
      const text = config.text.trim();
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const color = hexToRgb(config.color);
      const textWidth = font.widthOfTextAtSize(text, config.fontSize);
      const textHeight = font.heightAtSize(config.fontSize);

      for (const page of pages) {
        const { width, height } = page.getSize();
        const { x, y } = computePosition(config.position, width, height, textWidth, textHeight);
        page.drawText(text, {
          x,
          y,
          size: config.fontSize,
          font,
          color,
          opacity,
          rotate: degrees(config.rotation),
        });
      }
    } else if (config.imageFile) {
      const image = await embedWatermarkImage(pdfDoc, config.imageFile);
      for (const page of pages) {
        const { width, height } = page.getSize();
        const drawWidth = width * (config.imageScale / 100);
        const drawHeight = (image.height / image.width) * drawWidth;
        const { x, y } = computePosition(config.position, width, height, drawWidth, drawHeight);
        page.drawImage(image, {
          x,
          y,
          width: drawWidth,
          height: drawHeight,
          opacity,
          rotate: degrees(config.rotation),
        });
      }
    }

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
    const fileName = `${sanitizeFileName(outputName)}.pdf`;

    return { success: true, blob, fileName, pageCount: pages.length };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan watermark ke PDF.",
    };
  }
}
