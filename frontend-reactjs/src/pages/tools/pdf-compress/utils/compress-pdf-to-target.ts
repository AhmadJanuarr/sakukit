import { PDFDocument } from "pdf-lib";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PdfColorMode = "color" | "grayscale";

async function buildPdfFromRenderedPages(
  pdfDocProxy: PDFDocumentProxy,
  scale: number,
  quality: number,
  colorMode: PdfColorMode,
): Promise<Blob> {
  const outDoc = await PDFDocument.create();

  for (let i = 1; i <= pdfDocProxy.numPages; i += 1) {
    const page = await pdfDocProxy.getPage(i);
    const baseViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (colorMode === "grayscale") {
      ctx.filter = "grayscale(100%)";
    }

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const jpgBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!jpgBlob) throw new Error(`Gagal merender halaman ${i}`);

    const jpgImage = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
    const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
    outPage.drawImage(jpgImage, {
      x: 0,
      y: 0,
      width: baseViewport.width,
      height: baseViewport.height,
    });
  }

  const bytes = await outDoc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function compressPdfToTargetKb(
  file: File,
  targetKb: number,
  colorMode: PdfColorMode,
  bytesPerKb: 1024 | 1000 = 1024,
): Promise<Blob> {
  const targetBytes = Math.max(1024, targetKb * bytesPerKb);
  const data = new Uint8Array(await file.arrayBuffer());
  const pdfDocProxy = await getDocument({ data }).promise;

  const scales = [1.4, 1.1, 0.85, 0.65];
  let bestBlob: Blob | null = null;

  for (const scale of scales) {
    let low = 0.15;
    let high = 0.92;

    for (let i = 0; i < 5; i += 1) {
      const mid = (low + high) / 2;
      const blob = await buildPdfFromRenderedPages(pdfDocProxy, scale, mid, colorMode);
      if (blob.size <= targetBytes) {
        bestBlob = blob;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (bestBlob && bestBlob.size <= targetBytes) {
      return bestBlob;
    }

    const fallback = await buildPdfFromRenderedPages(pdfDocProxy, scale, 0.15, colorMode);
    bestBlob = fallback;
    if (fallback.size <= targetBytes) {
      return fallback;
    }
  }

  return bestBlob!;
}
