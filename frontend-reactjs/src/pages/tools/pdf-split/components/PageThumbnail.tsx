import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { memo, useEffect, useRef, useState } from "react";
import { cn } from "@/shared/utils/class-names";

const THUMBNAIL_WIDTH = 160;

type RenderState = "loading" | "done" | "failed";

interface PageThumbnailProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  highlighted: boolean;
  selectable: boolean;
  onToggle: (pageNumber: number) => void;
}

export const PageThumbnail = memo(function PageThumbnail({
  pdf,
  pageNumber,
  highlighted,
  selectable,
  onToggle,
}: PageThumbnailProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [renderState, setRenderState] = useState<RenderState>("loading");

  useEffect(() => {
    const element = buttonRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let cancelled = false;
    let renderTask: RenderTask | undefined;
    setRenderState("loading");

    (async () => {
      try {
        const page = await pdf.getPage(pageNumber);
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: (THUMBNAIL_WIDTH * pixelRatio) / baseViewport.width });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
        page.cleanup();
        if (!cancelled) setRenderState("done");
      } catch (error) {
        const isCancelled = error instanceof Error && error.name === "RenderingCancelledException";
        if (!cancelled && !isCancelled) setRenderState("failed");
      }
    })();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, isVisible]);

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={!selectable}
      onClick={() => onToggle(pageNumber)}
      aria-pressed={selectable ? highlighted : undefined}
      aria-label={`Halaman ${pageNumber}`}
      className={cn(
        "border-line-strong flex w-full flex-col items-center gap-2 rounded-md border bg-white p-2 transition",
        selectable ? "hover:border-ink-accent cursor-pointer active:scale-[0.98]" : "cursor-default",
        highlighted && "border-ink-accent ring-1",
      )}
    >
      <div className="relative flex aspect-3/4 w-full items-center justify-center overflow-hidden rounded-sm bg-neutral-100">
        {renderState === "loading" && <span className="text-ink-secondary text-xs">Memuat…</span>}
        {renderState === "failed" && <span className="text-xs text-red-600">Gagal dimuat</span>}
        <canvas ref={canvasRef} className={cn("h-full w-full object-contain", renderState !== "done" && "hidden")} />
        {highlighted && (
          <span
            aria-hidden="true"
            className="bg-ink-accent absolute top-1 right-1 flex size-5 items-center justify-center rounded-full text-xs text-white"
          >
            ✓
          </span>
        )}
      </div>
      <span className="text-ink-secondary text-xs">{pageNumber}</span>
    </button>
  );
});
