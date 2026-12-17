import { cn } from "@/shared/utils/class-names";
import type { QrConfig, QrErrorCorrection } from "../types";

const ERROR_LEVELS: { value: QrErrorCorrection; label: string }[] = [
  { value: "L", label: "L (7%)" },
  { value: "M", label: "M (15%)" },
  { value: "Q", label: "Q (25%)" },
  { value: "H", label: "H (30%)" },
];

interface QrControlsProps {
  config: QrConfig;
  onChange: (patch: Partial<QrConfig>) => void;
}

export function QrControls({ config, onChange }: QrControlsProps) {
  return (
    <div className="space-y-4">
      <label className="text-ink-secondary block space-y-1.5 text-xs">
        <span>Teks atau URL</span>
        <textarea
          rows={3}
          value={config.text}
          placeholder="Masukkan URL, teks, atau nomor…"
          onChange={(event) => onChange({ text: event.target.value })}
          className="border-line-light bg-base-primary w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </label>

      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-ink-secondary text-xs">Tingkat koreksi error</span>
          <div className="group relative inline-flex items-center">
            <button
              type="button"
              aria-label="Penjelasan tingkat koreksi error"
              aria-describedby="qr-error-correction-info"
              className="border-line-strong text-ink-secondary hover:text-ink-primary focus-visible:outline-ink-accent flex h-4 w-4 cursor-help items-center justify-center rounded-full border text-[10px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              ?
            </button>
            <div
              id="qr-error-correction-info"
              role="tooltip"
              className="border-line-strong bg-base-primary text-ink-primary pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-lg border p-3 text-[11px] leading-relaxed opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
            >
              <p className="mb-1 font-semibold">Kemampuan QR tetap terbaca meski rusak:</p>
              <ul className="text-ink-secondary space-y-0.5">
                <li><strong>L (7%)</strong>: Paling sederhana, untuk teks pendek.</li>
                <li><strong>M (15%)</strong>: Standar umum (rekomendasi).</li>
                <li><strong>Q (25%)</strong>: Tahan goresan/noda ringan.</li>
                <li><strong>H (30%)</strong>: Paling kuat, cocok jika ada logo.</li>
              </ul>
            </div>
          </div>
        </div>
        <div
          role="radiogroup"
          aria-label="Tingkat koreksi error QR"
          className="border-line-strong bg-base-secondary/50 grid w-full grid-cols-4 gap-0.5 rounded-sm border p-0.5"
        >
          {ERROR_LEVELS.map((level) => {
            const isActive = config.errorCorrection === level.value;
            return (
              <button
                key={level.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onChange({ errorCorrection: level.value })}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-2 text-xs transition-colors sm:h-8",
                  "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
                  isActive
                    ? "border-ink-accent/25 bg-base-accent text-ink-accent"
                    : "border-line-light bg-base-secondary text-ink-secondary enabled:hover:bg-base-primary",
                )}
              >
                {level.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Ukuran ({config.size}px)</span>
          <input
            type="range"
            min={128}
            max={512}
            step={32}
            value={config.size}
            onChange={(event) => onChange({ size: Number(event.target.value) })}
            className="w-full cursor-pointer"
          />
        </label>

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Warna QR</span>
          <input
            type="color"
            value={config.fgColor}
            onChange={(event) => onChange({ fgColor: event.target.value })}
            className="h-8 w-full cursor-pointer rounded border p-0.5"
          />
        </label>

        <label className="text-ink-secondary space-y-1.5 text-xs">
          <span>Warna Latar</span>
          <input
            type="color"
            value={config.bgColor}
            onChange={(event) => onChange({ bgColor: event.target.value })}
            className="h-8 w-full cursor-pointer rounded border p-0.5"
          />
        </label>
      </div>
    </div>
  );
}
