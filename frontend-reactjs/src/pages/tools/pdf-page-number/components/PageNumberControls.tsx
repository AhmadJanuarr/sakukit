import { cn } from "@/shared/utils/class-names";
import type { PageNumberConfig, PageNumberFormat, PageNumberPosition } from "../types";

const POSITION_OPTIONS: { value: PageNumberPosition; label: string }[] = [
  { value: "top-left", label: "Kiri Atas" },
  { value: "top-center", label: "Tengah Atas" },
  { value: "top-right", label: "Kanan Atas" },
  { value: "bottom-left", label: "Kiri Bawah" },
  { value: "bottom-center", label: "Tengah Bawah" },
  { value: "bottom-right", label: "Kanan Bawah" },
];

const FORMAT_OPTIONS: { value: PageNumberFormat; label: string }[] = [
  { value: "number", label: "1, 2, 3" },
  { value: "of-total", label: "1 / 10" },
  { value: "label", label: "Hal. 1" },
];

interface PageNumberControlsProps {
  config: PageNumberConfig;
  isProcessing: boolean;
  onChange: (patch: Partial<PageNumberConfig>) => void;
}

export function PageNumberControls({ config, isProcessing, onChange }: PageNumberControlsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Posisi nomor halaman</span>
        <div
          role="radiogroup"
          aria-label="Posisi nomor halaman"
          className="border-line-strong bg-base-secondary/50 grid w-full grid-cols-3 gap-0.5 rounded-sm border p-0.5"
        >
          {POSITION_OPTIONS.map((option) => {
            const isActive = config.position === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isProcessing}
                onClick={() => onChange({ position: option.value })}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-2 text-xs transition-colors sm:h-8",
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

      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Format penomoran</span>
        <div
          role="radiogroup"
          aria-label="Format penomoran"
          className="border-line-strong bg-base-secondary/50 grid w-full max-w-sm grid-cols-3 gap-0.5 rounded-sm border p-0.5"
        >
          {FORMAT_OPTIONS.map((option) => {
            const isActive = config.format === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isProcessing}
                onClick={() => onChange({ format: option.value })}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-3 text-xs transition-colors sm:h-8",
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

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Mulai dari nomor</span>
          <input
            type="number"
            min={1}
            value={config.startFrom}
            disabled={isProcessing}
            onChange={(event) => onChange({ startFrom: Math.max(1, Number(event.target.value) || 1) })}
            className="bg-base-primary w-full rounded border px-3 py-1.5 text-sm disabled:opacity-50"
          />
        </label>

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Ukuran font ({config.fontSize}px)</span>
          <input
            type="range"
            min={8}
            max={28}
            value={config.fontSize}
            disabled={isProcessing}
            onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
            className="w-full"
          />
        </label>

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Warna teks</span>
          <input
            type="color"
            value={config.color}
            disabled={isProcessing}
            onChange={(event) => onChange({ color: event.target.value })}
            className="h-8 w-full cursor-pointer rounded border p-0.5 disabled:opacity-50"
          />
        </label>
      </div>

      <label className="text-ink-secondary flex cursor-pointer items-center gap-2 text-xs">
        <input
          type="checkbox"
          checked={config.skipFirstPage}
          disabled={isProcessing}
          onChange={(event) => onChange({ skipFirstPage: event.target.checked })}
        />
        <span>Lewati halaman pertama (cover)</span>
      </label>
    </div>
  );
}
