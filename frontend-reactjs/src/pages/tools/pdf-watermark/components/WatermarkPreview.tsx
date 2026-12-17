import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { cn } from "@/shared/utils/class-names";
import type { WatermarkConfig, WatermarkPosition } from "../types";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface WatermarkPreviewProps {
  file: File;
  config: WatermarkConfig;
}

const POSITION_CLASSES: Record<WatermarkPosition, string> = {
  center: "items-center justify-center",
  "top-left": "items-start justify-start p-4",
  "top-right": "items-start justify-end p-4",
  "bottom-left": "items-end justify-start p-4",
  "bottom-right": "items-end justify-end p-4",
};

export function WatermarkPreview({ file, config }: WatermarkPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleRatio, setScaleRatio] = useState(0.5);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    const renderFirstPage = async () => {
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        const pdf = await getDocument({ data }).promise;
        if (cancelled) return;

        const page = await pdf.getPage(1);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 360;
        const scale = targetWidth / baseViewport.width;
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

  return (
    <div className="border-line-light bg-base-primary flex flex-col items-center justify-center rounded-lg border p-3">
      <p className="text-ink-secondary mb-2 text-[11px]">Preview Halaman 1</p>

      {status === "error" ? (
        <p className="py-12 text-xs text-red-600">Gagal memuat preview PDF.</p>
      ) : (
        <div className="relative inline-block overflow-hidden rounded border bg-white shadow-xs">
          <canvas ref={canvasRef} className={cn("block max-w-full", status === "loading" && "opacity-0")} />
          {status === "ready" && config.type === "text" && config.text.trim() && (
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 flex overflow-hidden",
                POSITION_CLASSES[config.position],
              )}
            >
              <span
                className="font-bold whitespace-nowrap select-none"
                style={{
                  fontSize: `${Math.max(8, config.fontSize * scaleRatio)}px`,
                  color: config.color,
                  opacity: config.opacity,
                  transform: `rotate(${-config.rotation}deg)`,
                }}
              >
                {config.text}
              </span>
            </div>
          )}
          {status === "ready" && config.type === "image" && config.imagePreviewUrl && (
            <div
              aria-hidden="true"
              className={cn("pointer-events-none absolute inset-0 flex overflow-hidden", POSITION_CLASSES[config.position])}
            >
              <img
                src={config.imagePreviewUrl}
                alt=""
                className="select-none object-contain"
                style={{
                  width: `${config.imageScale}%`,
                  opacity: config.opacity,
                  transform: `rotate(${-config.rotation}deg)`,
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
