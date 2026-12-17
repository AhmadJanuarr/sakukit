import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useState } from "react";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export type PdfPreviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; pdf: PDFDocumentProxy }
  | { status: "error"; message: string };

const getLoadErrorMessage = (error: unknown): string =>
  error instanceof Error && error.name === "PasswordException"
    ? "PDF dikunci kata sandi dan tidak dapat diproses"
    : "PDF tidak dapat dibaca. Pastikan file tidak rusak.";

export function usePdfDocument(file: File | null): PdfPreviewState {
  const [preview, setPreview] = useState<PdfPreviewState>({ status: "idle" });

  useEffect(() => {
    if (!file) {
      setPreview({ status: "idle" });
      return;
    }

    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | undefined;
    setPreview({ status: "loading" });

    (async () => {
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        if (cancelled) return;
        loadingTask = getDocument({ data });
        const pdf = await loadingTask.promise;
        if (!cancelled) setPreview({ status: "ready", pdf });
      } catch (error) {
        if (!cancelled) setPreview({ status: "error", message: getLoadErrorMessage(error) });
      }
    })();

    return () => {
      cancelled = true;
      void loadingTask?.destroy();
    };
  }, [file]);

  return preview;
}
