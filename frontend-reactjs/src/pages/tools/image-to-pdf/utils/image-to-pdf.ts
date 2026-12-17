import { PDFDocument, type PDFImage } from "pdf-lib";
import type { ConvertToPdfResult, ImageItem, PageSizeOption } from "../types";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const A4_MARGIN = 24;

export function sanitizeFileName(raw: string, fallback = "gambar-ke-pdf"): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\.pdf$/i, "");
  return cleaned || fallback;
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

async function embedImage(pdfDoc: PDFDocument, file: File): Promise<PDFImage> {
  const type = file.type.toLowerCase();
  if (type === "image/jpeg" || type === "image/jpg") {
    return pdfDoc.embedJpg(await file.arrayBuffer());
  }
  if (type === "image/png") {
    return pdfDoc.embedPng(await file.arrayBuffer());
  }
  // WebP atau format lain dikonversi ke PNG via canvas
  const pngBytes = await convertToPngBytes(file);
  return pdfDoc.embedPng(pngBytes);
}

export async function convertImagesToPdf(
  items: ImageItem[],
  pageSize: PageSizeOption,
  outputName: string,
): Promise<ConvertToPdfResult> {
  if (items.length === 0) {
    return { success: false, error: "Pilih minimal satu gambar terlebih dahulu." };
  }

  try {
    const pdfDoc = await PDFDocument.create();

    for (const item of items) {
      const image = await embedImage(pdfDoc, item.file);

      if (pageSize === "fit") {
        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      } else {
        const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
        const maxWidth = A4_WIDTH - A4_MARGIN * 2;
        const maxHeight = A4_HEIGHT - A4_MARGIN * 2;
        const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
        const drawWidth = image.width * scale;
        const drawHeight = image.height * scale;
        const x = (A4_WIDTH - drawWidth) / 2;
        const y = (A4_HEIGHT - drawHeight) / 2;

        page.drawImage(image, { x, y, width: drawWidth, height: drawHeight });
      }
    }

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
    const fileName = `${sanitizeFileName(outputName)}.pdf`;

    return { success: true, blob, fileName, pageCount: items.length };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengonversi gambar ke PDF.",
    };
  }
}
