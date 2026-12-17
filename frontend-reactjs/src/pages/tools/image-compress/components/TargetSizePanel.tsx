import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import type { TargetImageFormat } from "../utils/compress-to-target";

const PRESET_KBS = [10, 20, 30, 50, 100, 200, 500];
const FORMATS: { value: TargetImageFormat; label: string }[] = [
  { value: "jpeg", label: "JPG" },
  { value: "webp", label: "WebP" },
  { value: "png", label: "PNG" },
];

interface TargetSizePanelProps {
  targetKb: number;
  bytesPerKb: 1024 | 1000;
  format: TargetImageFormat;
  isProcessing: boolean;
  hasFiles: boolean;
  fileCount: number;
  onTargetKbChange: (kb: number) => void;
  onBytesPerKbChange: (val: 1024 | 1000) => void;
  onFormatChange: (fmt: TargetImageFormat) => void;
  onCompressTarget: () => void;
}

export function TargetSizePanel({
  targetKb,
  bytesPerKb,
  format,
  isProcessing,
  hasFiles,
  fileCount,
  onTargetKbChange,
  onBytesPerKbChange,
  onFormatChange,
  onCompressTarget,
}: TargetSizePanelProps) {
  return (
    <div className="border-line-strong bg-base-secondary mt-4 space-y-4 rounded-xl border p-4">
      <div className="space-y-2">
        <span className="text-ink-secondary block text-xs font-medium">Target Ukuran (KB)</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_KBS.map((kb) => (
            <Button
              key={kb}
              type="button"
              size="xs"
              variant={targetKb === kb ? "secondary" : "outline"}
              disabled={isProcessing}
              onClick={() => onTargetKbChange(kb)}
            >
              {kb} KB
            </Button>
          ))}
          <label className="border-line-light bg-base-primary flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
            <span className="text-ink-secondary">Custom:</span>
            <input
              type="number"
              min={5}
              max={5000}
              value={targetKb}
              disabled={isProcessing}
              onChange={(e) => onTargetKbChange(Math.max(5, Number(e.target.value) || 50))}
              className="w-16 bg-transparent font-mono text-xs outline-none"
            />
            <span className="text-ink-secondary">KB</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="space-y-1">
            <div className="border-line-strong bg-base-secondary/50 inline-flex gap-0.5 rounded-sm border p-0.5">
              {([1024, 1000] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onBytesPerKbChange(unit)}
                  className={cn(
                    "cursor-pointer rounded-xs px-2.5 py-1 text-xs transition",
                    bytesPerKb === unit
                      ? "bg-base-accent text-ink-accent"
                      : "text-ink-secondary hover:text-ink-primary",
                  )}
                >
                  1 KB = {unit} B
                </button>
              ))}
            </div>
            <p className="text-ink-secondary text-[11px]">
              Sebagian besar form menghitung 1024 B. Pilih 1000 B untuk batas aman.
            </p>
          </div>

          <div className="space-y-1">
            <div className="border-line-strong bg-base-secondary/50 inline-flex gap-0.5 rounded-sm border p-0.5">
              {FORMATS.map((fmt) => (
                <button
                  key={fmt.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onFormatChange(fmt.value)}
                  className={cn(
                    "cursor-pointer rounded-xs px-2.5 py-1 text-xs transition",
                    format === fmt.value
                      ? "bg-base-accent text-ink-accent"
                      : "text-ink-secondary hover:text-ink-primary",
                  )}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
            <p className="text-ink-secondary text-[11px]">
              JPG untuk foto, WebP paling ringan, PNG menjaga transparansi.
            </p>
          </div>
        </div>

        <Button type="button" size="sm" disabled={isProcessing || !hasFiles} onClick={onCompressTarget}>
          {isProcessing
            ? "Mengompres…"
            : fileCount > 1
              ? `Kompres & Download ZIP (${fileCount} File)`
              : `Kompres ke ${targetKb} KB`}
        </Button>
      </div>
    </div>
  );
}
