import type { PaletteSwatch } from "../types";

interface PaletteSwatchGridProps {
  swatches: PaletteSwatch[];
  onCopyHex: (hex: string) => void;
}

export function PaletteSwatchGrid({ swatches, onCopyHex }: PaletteSwatchGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {swatches.map((swatch) => (
        <button
          key={`${swatch.label}-${swatch.hex}`}
          type="button"
          onClick={() => onCopyHex(swatch.hex)}
          className="border-line-strong group flex aspect-[4/5] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          style={{ backgroundColor: swatch.hex, color: swatch.contrastText }}
        >
          <span className="text-[11px] font-medium opacity-80">{swatch.label}</span>
          <div>
            <p className="font-mono text-sm font-bold tracking-wide">{swatch.hex}</p>
            <p className="text-[10px] opacity-0 transition-opacity group-hover:opacity-80">Klik untuk salin</p>
          </div>
        </button>
      ))}
    </div>
  );
}
