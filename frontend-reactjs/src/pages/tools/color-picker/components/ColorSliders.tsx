import type { HslColor } from "../utils/color-converter";

interface ColorSlidersProps {
  hsl: HslColor;
  onChange: (patch: Partial<HslColor>) => void;
}

export function ColorSliders({ hsl, onChange }: ColorSlidersProps) {
  return (
    <div className="border-line-light bg-base-primary space-y-3 rounded-lg border p-3.5">
      <label className="text-ink-secondary block space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Hue</span>
          <span className="font-mono">{hsl.h}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={hsl.h}
          onChange={(event) => onChange({ h: Number(event.target.value) })}
          className="w-full cursor-pointer"
        />
      </label>

      <label className="text-ink-secondary block space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Saturation</span>
          <span className="font-mono">{hsl.s}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={hsl.s}
          onChange={(event) => onChange({ s: Number(event.target.value) })}
          className="w-full cursor-pointer"
        />
      </label>

      <label className="text-ink-secondary block space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Lightness</span>
          <span className="font-mono">{hsl.l}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={hsl.l}
          onChange={(event) => onChange({ l: Number(event.target.value) })}
          className="w-full cursor-pointer"
        />
      </label>
    </div>
  );
}
