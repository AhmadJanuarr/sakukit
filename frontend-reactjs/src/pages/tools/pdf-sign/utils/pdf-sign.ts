import { PDFDocument } from "pdf-lib";
import type { SignaturePlacement, SignPdfResult } from "../types";

export function sanitizeFileName(raw: string, fallback = "dokumen-ttd"): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\.pdf$/i, "");
  return cleaned || fallback;
}

export function renderTextSignatureDataUrl(text: string, fontCss: string, color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.font = `italic 64px ${fontCss}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.trim() || "Tanda Tangan", canvas.width / 2, canvas.height / 2);

  return canvas.toDataURL("image/png");
}

async function dataUrlToPngBytes(dataUrl: string): Promise<Uint8Array> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new Uint8Array(await blob.arrayBuffer());
}

export async function applySignatureToPdf(
  file: File,
  signatureDataUrl: string,
  placement: SignaturePlacement,
  outputName: string,
): Promise<SignPdfResult> {
  if (!signatureDataUrl) {
    return { success: false, error: "Buat atau pilih tanda tangan terlebih dahulu." };
  }

  try {
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();
    const pageIndex = Math.max(0, Math.min(pages.length - 1, placement.pageNumber - 1));
    const page = pages[pageIndex];

    const pngBytes = await dataUrlToPngBytes(signatureDataUrl);
    const pngImage = await pdfDoc.embedPng(pngBytes);

    const { width: pageWidth, height: pageHeight } = page.getSize();
    const drawWidth = pageWidth * placement.widthRatio;
    const drawHeight = (pngImage.height / pngImage.width) * drawWidth;

    const x = Math.max(0, Math.min(pageWidth - drawWidth, placement.xRatio * pageWidth - drawWidth / 2));
    const y = Math.max(0, Math.min(pageHeight - drawHeight, pageHeight - placement.yRatio * pageHeight - drawHeight / 2));

    page.drawImage(pngImage, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });

    const savedBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(savedBytes)], { type: "application/pdf" });
    return { success: true, blob, fileName: `${sanitizeFileName(outputName)}.pdf` };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menandatangani PDF.",
    };
  }
}
