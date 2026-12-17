import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { cn } from "@/shared/utils/class-names";
import type { PageNumberConfig, PageNumberPosition } from "../types";
import { formatPageLabel } from "../utils/pdf-page-number";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PageNumberPreviewProps {
  file: File;
  config: PageNumberConfig;
}

const POSITION_CLASSES: Record<PageNumberPosition, string> = {
  "top-left": "items-start justify-start",
  "top-center": "items-start justify-center",
  "top-right": "items-start justify-end",
  "bottom-left": "items-end justify-start",
  "bottom-center": "items-end justify-center",
  "bottom-right": "items-end justify-end",
};

export function PageNumberPreview({ file, config }: PageNumberPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleRatio, setScaleRatio] = useState(0.5);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    const renderFirstPage = async () => {
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        const pdf = await getDocument({ data }).promise;
        if (cancelled) return;

        setTotalPages(pdf.numPages);
        const page = await pdf.getPage(1);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = 360 / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        setScaleRatio(scale);

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    renderFirstPage();
    return () => {
      cancelled = true;
    };
  }, [file]);

  const totalDisplay = config.startFrom + totalPages - 1 - (config.skipFirstPage ? 1 : 0);
  const previewText = formatPageLabel(config.startFrom, totalDisplay, config.format);

  return (
    <div className="border-line-light bg-base-primary flex flex-col items-center justify-center rounded-lg border p-3">
      <p className="text-ink-secondary mb-2 text-[11px]">
        Preview Halaman 1 {config.skipFirstPage && "(Dilewati)"}
      </p>

      {status === "error" ? (
        <p className="py-12 text-xs text-red-600">Gagal memuat preview PDF.</p>
      ) : (
        <div className="relative inline-block overflow-hidden rounded border bg-white shadow-xs">
          <canvas ref={canvasRef} className={cn("block max-w-full", status === "loading" && "opacity-0")} />
          {status === "ready" && !config.skipFirstPage && (
            <div
              aria-hidden="true"
              className={cn("pointer-events-none absolute inset-0 flex p-4", POSITION_CLASSES[config.position])}
            >
              <span
                className="font-medium select-none"
                style={{
                  fontSize: `${Math.max(8, config.fontSize * scaleRatio)}px`,
                  color: config.color,
                }}
              >
                {previewText}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
