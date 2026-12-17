import { cn } from "@/shared/utils/class-names";
import type { PageSizeOption } from "../types";

const PAGE_SIZE_OPTIONS: { value: PageSizeOption; label: string }[] = [
  { value: "a4", label: "A4 (Proporsional)" },
  { value: "fit", label: "Sesuai Gambar" },
];

interface ImageToPdfControlBarProps {
  pageSize: PageSizeOption;
  outputName: string;
  isProcessing: boolean;
  canConvert: boolean;
  onPageSizeChange: (size: PageSizeOption) => void;
  onOutputNameChange: (name: string) => void;
  onConvert: () => void;
}

export function ImageToPdfControlBar({
  pageSize,
  outputName,
  isProcessing,
  canConvert,
  onPageSizeChange,
  onOutputNameChange,
  onConvert,
}: ImageToPdfControlBarProps) {
  return (
    <div className="border-line-strong space-y-3 border-t px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ink-secondary text-xs">Ukuran halaman</span>
        <div
          role="radiogroup"
          aria-label="Ukuran halaman PDF"
          className="border-line-strong bg-base-secondary/50 grid w-full max-w-sm grid-cols-2 gap-0.5 rounded-sm border p-0.5"
        >
          {PAGE_SIZE_OPTIONS.map((option) => {
            const isActive = pageSize === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isProcessing}
                onClick={() => onPageSizeChange(option.value)}
                className={cn(
                  "relative flex h-11 cursor-pointer items-center justify-center rounded-xs border px-4 text-sm transition-colors sm:h-8",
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

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-ink-secondary flex min-w-0 flex-1 items-center gap-2 text-xs">
          <span className="shrink-0">Nama hasil</span>
          <input
            type="text"
            value={outputName}
            disabled={isProcessing}
            onChange={(event) => onOutputNameChange(event.target.value)}
            className="min-w-0 flex-1 rounded border px-3 py-1.5 text-sm disabled:opacity-50"
          />
        </label>
        <button
          type="button"
          onClick={onConvert}
          disabled={isProcessing || !canConvert}
          className="cursor-pointer rounded bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isProcessing ? "Memproses…" : "Buat PDF"}
        </button>
      </div>
    </div>
  );
}
