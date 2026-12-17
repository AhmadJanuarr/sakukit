import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import type { PdfColorMode } from "../utils/compress-pdf-to-target";

const PRESET_LIMITS = [
  { label: "50 KB", kb: 50 },
  { label: "100 KB", kb: 100 },
  { label: "150 KB", kb: 150 },
  { label: "200 KB", kb: 200 },
  { label: "300 KB", kb: 300 },
  { label: "500 KB", kb: 500 },
  { label: "1 MB", kb: 1024 },
];

interface PdfTargetSizePanelProps {
  targetKb: number;
  bytesPerKb: 1024 | 1000;
  colorMode: PdfColorMode;
  isProcessing: boolean;
  fileCount: number;
  onTargetKbChange: (kb: number) => void;
  onBytesPerKbChange: (val: 1024 | 1000) => void;
  onColorModeChange: (mode: PdfColorMode) => void;
  onCompressTarget: () => void;
}

export function PdfTargetSizePanel({
  targetKb,
  bytesPerKb,
  colorMode,
  isProcessing,
  fileCount,
  onTargetKbChange,
  onBytesPerKbChange,
  onColorModeChange,
  onCompressTarget,
}: PdfTargetSizePanelProps) {
  return (
    <div className="border-line-strong bg-base-secondary space-y-4 rounded-xl border p-4">
      <div className="space-y-2">
        <span className="text-ink-secondary block text-xs font-medium">Batas Ukuran Maksimal (Target)</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_LIMITS.map((preset) => (
            <Button
              key={preset.kb}
              type="button"
              size="xs"
              variant={targetKb === preset.kb ? "secondary" : "outline"}
              disabled={isProcessing}
              onClick={() => onTargetKbChange(preset.kb)}
            >
              {preset.label}
            </Button>
          ))}
          <label className="border-line-light bg-base-primary flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
            <span className="text-ink-secondary">Custom:</span>
            <input
              type="number"
              min={20}
              max={10240}
              value={targetKb}
              disabled={isProcessing}
              onChange={(e) => onTargetKbChange(Math.max(20, Number(e.target.value) || 200))}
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
              Sebagian besar portal menghitung 1024 B. Pilih 1000 B untuk batas aman.
            </p>
          </div>

          <div className="space-y-1">
            <div className="border-line-strong bg-base-secondary/50 inline-flex gap-0.5 rounded-sm border p-0.5">
              {(
                [
                  { value: "color", label: "Warna" },
                  { value: "grayscale", label: "Grayscale (Hemat)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onColorModeChange(opt.value)}
                  className={cn(
                    "cursor-pointer rounded-xs px-2.5 py-1 text-xs transition",
                    colorMode === opt.value
                      ? "bg-base-accent text-ink-accent"
                      : "text-ink-secondary hover:text-ink-primary",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-ink-secondary text-[11px]">
              Warna menjaga warna stempel/foto; Grayscale lebih hemat ukuran.
            </p>
          </div>
        </div>

        <Button type="button" size="sm" disabled={isProcessing} onClick={onCompressTarget}>
          {isProcessing
            ? "Mengompres…"
            : fileCount > 1
              ? `Kompres & Download ZIP (${fileCount} File)`
              : `Kompres ke ≤ ${targetKb} KB`}
        </Button>
      </div>
    </div>
  );
}
