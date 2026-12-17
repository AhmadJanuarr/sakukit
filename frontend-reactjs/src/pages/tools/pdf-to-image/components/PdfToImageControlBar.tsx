import { cn } from "@/shared/utils/class-names";
import type { ImageOutputFormat } from "../types";
import { Button } from "@/shared/components/ui/Button";

const FORMAT_OPTIONS: { value: ImageOutputFormat; label: string }[] = [
  { value: "png", label: "PNG (Jernih)" },
  { value: "jpeg", label: "JPG (Lebih Ringan)" },
];

interface PdfToImageControlBarProps {
  format: ImageOutputFormat;
  pageCount: number;
  isBusy: boolean;
  isZipping: boolean;
  onFormatChange: (format: ImageOutputFormat) => void;
  onDownloadAllZip: () => void;
}

export function PdfToImageControlBar({
  format,
  pageCount,
  isBusy,
  isZipping,
  onFormatChange,
  onDownloadAllZip,
}: PdfToImageControlBarProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ink-secondary text-xs">Format gambar</span>
        <div
          role="radiogroup"
          aria-label="Format gambar hasil"
          className="border-line-strong bg-base-secondary/50 grid w-full max-w-xs grid-cols-2 gap-0.5 rounded-sm border p-0.5"
        >
          {FORMAT_OPTIONS.map((option) => {
            const isActive = format === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isBusy}
                onClick={() => onFormatChange(option.value)}
                className={cn(
                  "relative flex h-11 cursor-pointer items-center justify-center rounded-xs border px-3 text-xs transition-colors sm:h-8",
                  "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  isActive
                    ? "border-ink-accent/25 bg-base-accent text-ink-accent"
                    : "border-line-light bg-base-secondary text-ink-secondary enabled:hover:bg-base-primary",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <Button size="sm" type="button" variant="default" onClick={onDownloadAllZip} disabled={isBusy || pageCount === 0}>
        {isZipping ? "Menyiapkan ZIP…" : `Unduh Semua (${pageCount} ZIP)`}
      </Button>
    </div>
  );
}
