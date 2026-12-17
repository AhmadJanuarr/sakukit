import { cn } from "@/shared/utils/class-names";

interface ColorPaletteHistoryProps {
  colors: string[];
  activeHex: string;
  onSelect: (hex: string) => void;
}

export function ColorPaletteHistory({ colors, activeHex, onSelect }: ColorPaletteHistoryProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center gap-3 border-t px-5 py-3.5">
      <span className="text-ink-secondary text-xs">Warna cepat & riwayat</span>
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((color) => {
          const isActive = color === activeHex;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onSelect(color)}
              title={color}
              aria-label={`Pilih warna ${color}`}
              className={cn(
                "h-7 w-7 cursor-pointer rounded-md border transition-transform hover:scale-110",
                isActive ? "ring-ink-accent ring-2 ring-offset-2" : "border-line-strong",
              )}
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
    </div>
  );
}
