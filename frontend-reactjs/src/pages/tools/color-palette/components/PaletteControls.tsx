import { useEffect, useState } from "react";
import { cn } from "@/shared/utils/class-names";
import type { HarmonyMode } from "../types";

const HARMONY_OPTIONS: { value: HarmonyMode; label: string }[] = [
  { value: "analogous", label: "Analogous" },
  { value: "complementary", label: "Complementary" },
  { value: "triadic", label: "Triadic" },
  { value: "monochromatic", label: "Monochromatic" },
];

interface PaletteControlsProps {
  baseHex: string;
  mode: HarmonyMode;
  onHexChange: (hex: string) => void;
  onHexInput: (raw: string) => void;
  onModeChange: (mode: HarmonyMode) => void;
  onRandomize: () => void;
}

export function PaletteControls({
  baseHex,
  mode,
  onHexChange,
  onHexInput,
  onModeChange,
  onRandomize,
}: PaletteControlsProps) {
  const [draft, setDraft] = useState(baseHex);

  useEffect(() => {
    setDraft(baseHex);
  }, [baseHex]);

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Warna dasar</span>
        <div className="flex items-center gap-2">
          <label className="border-line-strong relative h-9 w-11 cursor-pointer overflow-hidden rounded-md border">
            <span className="block h-full w-full" style={{ backgroundColor: baseHex }} />
            <input
              type="color"
              value={baseHex}
              onChange={(event) => onHexChange(event.target.value.toUpperCase())}
              aria-label="Pilih warna dasar"
              className="sr-only"
            />
          </label>
          <input
            type="text"
            value={draft}
            onChange={(event) => {
              const val = event.target.value;
              setDraft(val);
              onHexInput(val);
            }}
            onBlur={() => setDraft(baseHex)}
            aria-label="Kode HEX warna dasar"
            className="border-line-light bg-base-primary h-9 w-28 rounded-md border px-3 font-mono text-sm outline-none"
          />
          <button
            type="button"
            onClick={onRandomize}
            className="border-line-light bg-base-primary text-ink-primary hover:bg-base-secondary h-9 cursor-pointer rounded-md border px-3 text-xs font-medium"
          >
            Acak
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Harmoni warna</span>
        <div
          role="radiogroup"
          aria-label="Mode harmoni warna"
          className="border-line-strong bg-base-secondary/50 grid grid-cols-2 gap-0.5 rounded-sm border p-0.5 sm:grid-cols-4"
        >
          {HARMONY_OPTIONS.map((option) => {
            const isActive = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onModeChange(option.value)}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-3 text-xs transition-colors sm:h-8",
                  "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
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
    </div>
  );
}
