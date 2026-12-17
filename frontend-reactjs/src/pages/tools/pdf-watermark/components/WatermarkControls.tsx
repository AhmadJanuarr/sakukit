import { cn } from "@/shared/utils/class-names";
import type { WatermarkConfig, WatermarkPosition, WatermarkType } from "../types";

const TYPE_OPTIONS: { value: WatermarkType; label: string }[] = [
  { value: "text", label: "Teks" },
  { value: "image", label: "Gambar" },
];

const POSITION_OPTIONS: { value: WatermarkPosition; label: string }[] = [
  { value: "center", label: "Tengah" },
  { value: "top-left", label: "Kiri Atas" },
  { value: "top-right", label: "Kanan Atas" },
  { value: "bottom-left", label: "Kiri Bawah" },
  { value: "bottom-right", label: "Kanan Bawah" },
];

interface WatermarkControlsProps {
  config: WatermarkConfig;
  isProcessing: boolean;
  onChange: (patch: Partial<WatermarkConfig>) => void;
  onSelectImage: (file: File | null) => void;
}

export function WatermarkControls({
  config,
  isProcessing,
  onChange,
  onSelectImage,
}: WatermarkControlsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Jenis watermark</span>
        <div
          role="radiogroup"
          aria-label="Jenis watermark"
          className="border-line-strong bg-base-secondary/50 grid w-full max-w-xs grid-cols-2 gap-0.5 rounded-sm border p-0.5"
        >
          {TYPE_OPTIONS.map((option) => {
            const isActive = config.type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isProcessing}
                onClick={() => onChange({ type: option.value })}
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

      {config.type === "text" ? (
        <label className="text-ink-secondary block space-y-1.5 text-xs">
          <span>Teks watermark</span>
          <input
            type="text"
            value={config.text}
            disabled={isProcessing}
            placeholder="Contoh: RAHASIA, DRAFT, LUNAS"
            onChange={(event) => onChange({ text: event.target.value })}
            className="bg-base-primary w-full rounded border px-3 py-2 text-sm disabled:opacity-50"
          />
        </label>
      ) : (
        <div className="space-y-1.5 text-xs">
          <span className="text-ink-secondary block">Gambar watermark (JPG, PNG, WebP · Maks. 5 MB)</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-3 py-1.5 text-xs font-medium">
              <span>{config.imageFile ? "Ganti gambar" : "Pilih gambar"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                disabled={isProcessing}
                onChange={(event) => {
                  const selected = event.currentTarget.files?.[0] ?? null;
                  event.currentTarget.value = "";
                  if (selected) onSelectImage(selected);
                }}
                className="sr-only"
              />
            </label>
            {config.imageFile && (
              <>
                <span className="min-w-0 flex-1 truncate">{config.imageFile.name}</span>
                <button
                  type="button"
                  onClick={() => onSelectImage(null)}
                  disabled={isProcessing}
                  className="text-ink-secondary cursor-pointer rounded border px-2.5 py-1 text-xs hover:text-red-600 disabled:opacity-50"
                >
                  Hapus
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Posisi</span>
        <div
          role="radiogroup"
          aria-label="Posisi watermark"
          className="border-line-strong bg-base-secondary/50 grid w-full grid-cols-2 gap-0.5 rounded-sm border p-0.5 sm:grid-cols-5"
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

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {config.type === "text" ? (
          <label className="text-ink-secondary space-y-1.5 text-xs">
            <span>Ukuran font ({config.fontSize}px)</span>
            <input
              type="range"
              min={12}
              max={120}
              value={config.fontSize}
              disabled={isProcessing}
              onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
              className="w-full"
            />
          </label>
        ) : (
          <label className="text-ink-secondary space-y-1.5 text-xs">
            <span>Ukuran gambar ({config.imageScale}%)</span>
            <input
              type="range"
              min={10}
              max={90}
              value={config.imageScale}
              disabled={isProcessing}
              onChange={(event) => onChange({ imageScale: Number(event.target.value) })}
              className="w-full"
            />
          </label>
        )}

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Transparansi ({Math.round(config.opacity * 100)}%)</span>
          <input
            type="range"
            min={10}
            max={100}
            value={Math.round(config.opacity * 100)}
            disabled={isProcessing}
            onChange={(event) => onChange({ opacity: Number(event.target.value) / 100 })}
            className="w-full"
          />
        </label>

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Rotasi ({config.rotation}°)</span>
          <input
            type="range"
            min={-90}
            max={90}
            step={5}
            value={config.rotation}
            disabled={isProcessing}
            onChange={(event) => onChange({ rotation: Number(event.target.value) })}
            className="w-full"
          />
        </label>

        {config.type === "text" && (
          <label className="text-ink-secondary space-y-1.5 text-xs">
            <span>Warna</span>
            <input
              type="color"
              value={config.color}
              disabled={isProcessing}
              onChange={(event) => onChange({ color: event.target.value })}
              className="h-8 w-full cursor-pointer rounded border p-0.5 disabled:opacity-50"
            />
          </label>
        )}
      </div>
    </div>
  );
}
