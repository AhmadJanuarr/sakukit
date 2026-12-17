import JSZip from "jszip";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { ImageOutputFormat, RenderedPageImage } from "../types";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export function sanitizeBaseName(raw: string, fallback = "halaman"): string {
  const cleaned = raw
    .trim()
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|]/g, "-");
  return cleaned || fallback;
}

export async function renderPdfToImages(
  file: File,
  format: ImageOutputFormat,
  scale = 2,
): Promise<RenderedPageImage[]> {
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await getDocument({ data }).promise;
  const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
  const results: RenderedPageImage[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia");

    if (format === "jpeg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, mimeType, format === "jpeg" ? 0.92 : undefined),
    );
    if (!blob) throw new Error(`Gagal merender halaman ${pageNumber}`);

    results.push({
      pageNumber,
      blob,
      previewUrl: URL.createObjectURL(blob),
    });
  }

  return results;
}

export async function createImagesZip(
  pages: RenderedPageImage[],
  baseName: string,
  format: ImageOutputFormat,
): Promise<Blob> {
  const zip = new JSZip();
  const ext = format === "jpeg" ? "jpg" : "png";

  for (const page of pages) {
    zip.file(`${baseName}-halaman-${page.pageNumber}.${ext}`, page.blob);
  }

  return zip.generateAsync({ type: "blob" });
}
