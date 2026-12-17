import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import type { SignaturePlacement } from "../types";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfSignPreviewProps {
  file: File;
  signatureUrl: string;
  placement: SignaturePlacement;
  onPlacementChange: (patch: Partial<SignaturePlacement>) => void;
}

export function PdfSignPreview({
  file,
  signatureUrl,
  placement,
  onPlacementChange,
}: PdfSignPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    file
      .arrayBuffer()
      .then((buf) => getDocument({ data: new Uint8Array(buf) }).promise)
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;

    const renderPage = async () => {
      const pageNum = Math.max(1, Math.min(totalPages, placement.pageNumber));
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled) return;

      const baseViewport = page.getViewport({ scale: 1 });
      const scale = 380 / baseViewport.width;
      const viewport = page.getViewport({ scale });

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    };

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, totalPages, placement.pageNumber]);

  const handlePageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const xRatio = Math.max(0.1, Math.min(0.9, (event.clientX - rect.left) / rect.width));
    const yRatio = Math.max(0.1, Math.min(0.9, (event.clientY - rect.top) / rect.height));
    onPlacementChange({ xRatio, yRatio });
  };

  return (
    <div className="border-line-light bg-base-primary flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-ink-secondary">Klik pada halaman untuk pindah posisi TTD</span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={placement.pageNumber <= 1}
              onClick={() => onPlacementChange({ pageNumber: placement.pageNumber - 1 })}
            >
              ←
            </Button>
            <span className="text-ink-secondary">
              {placement.pageNumber}/{totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={placement.pageNumber >= totalPages}
              onClick={() => onPlacementChange({ pageNumber: placement.pageNumber + 1 })}
            >
              →
            </Button>
          </div>
        )}
      </div>

      {status === "error" ? (
        <p className="py-12 text-center text-xs text-red-600">Gagal memuat preview PDF.</p>
      ) : (
        <div
          onClick={handlePageClick}
          className="relative mx-auto inline-block cursor-crosshair overflow-hidden rounded border bg-white shadow-xs"
        >
          <canvas ref={canvasRef} className={cn("block max-w-full", status === "loading" && "opacity-0")} />
          {status === "ready" && signatureUrl && (
            <img
              src={signatureUrl}
              alt="Preview tanda tangan"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 object-contain select-none"
              style={{
                left: `${placement.xRatio * 100}%`,
                top: `${placement.yRatio * 100}%`,
                width: `${placement.widthRatio * 100}%`,
              }}
            />
          )}
        </div>
      )}

      <label className="text-ink-secondary flex items-center gap-3 text-xs">
        <span className="shrink-0">Ukuran TTD ({Math.round(placement.widthRatio * 100)}%)</span>
        <input
          type="range"
          min={10}
          max={50}
          value={Math.round(placement.widthRatio * 100)}
          onChange={(event) => onPlacementChange({ widthRatio: Number(event.target.value) / 100 })}
          className="w-full cursor-pointer"
        />
      </label>
    </div>
  );
}
