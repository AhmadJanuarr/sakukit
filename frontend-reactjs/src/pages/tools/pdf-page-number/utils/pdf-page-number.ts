import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { PageNumberConfig, PageNumberFormat, PageNumberPosition, PageNumberResult } from "../types";

export function sanitizeFileName(raw: string, fallback = "dokumen-bernomor"): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\.pdf$/i, "");
  return cleaned || fallback;
}

export function formatPageLabel(displayNumber: number, totalDisplay: number, format: PageNumberFormat): string {
  if (format === "of-total") return `${displayNumber} / ${totalDisplay}`;
  if (format === "label") return `Hal. ${displayNumber}`;
  return `${displayNumber}`;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return rgb(0.2, 0.2, 0.2);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

function computeCoordinates(
  position: PageNumberPosition,
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  textHeight: number,
  margin = 28,
) {
  const isTop = position.startsWith("top");
  const y = isTop ? pageHeight - textHeight - margin : margin;

  if (position.endsWith("left")) return { x: margin, y };
  if (position.endsWith("right")) return { x: Math.max(margin, pageWidth - textWidth - margin), y };
  return { x: (pageWidth - textWidth) / 2, y };
}

export async function applyPdfPageNumbers(
  file: File,
  config: PageNumberConfig,
  outputName: string,
): Promise<PageNumberResult> {
  try {
    const bytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const color = hexToRgb(config.color);
    const pages = pdfDoc.getPages();
    const totalPages = pages.length;

    const startOffset = Math.max(1, Math.floor(config.startFrom));
    const totalDisplay = startOffset + totalPages - 1 - (config.skipFirstPage ? 1 : 0);

    pages.forEach((page, index) => {
      if (config.skipFirstPage && index === 0) return;

      const displayNumber = startOffset + index - (config.skipFirstPage ? 1 : 0);
      const label = formatPageLabel(displayNumber, totalDisplay, config.format);
      const textWidth = font.widthOfTextAtSize(label, config.fontSize);
      const textHeight = font.heightAtSize(config.fontSize);
      const { width, height } = page.getSize();
      const { x, y } = computeCoordinates(config.position, width, height, textWidth, textHeight);

      page.drawText(label, {
        x,
        y,
        size: config.fontSize,
        font,
        color,
      });
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
    const fileName = `${sanitizeFileName(outputName)}.pdf`;

    return { success: true, blob, fileName, pageCount: totalPages };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan nomor halaman ke PDF.",
    };
  }
}
