interface ColorPreviewPanelProps {
  hex: string;
  contrastText: string;
  supportsEyeDropper: boolean;
  onNativePick: (hex: string) => void;
  onPickFromScreen: () => void;
  onPickRandom: () => void;
}

export function ColorPreviewPanel({
  hex,
  contrastText,
  supportsEyeDropper,
  onNativePick,
  onPickFromScreen,
  onPickRandom,
}: ColorPreviewPanelProps) {
  return (
    <div className="flex flex-col gap-3">
      <label
        className="border-line-strong relative flex aspect-[4/3] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 transition-transform active:scale-[0.99]"
        style={{ backgroundColor: hex, color: contrastText }}
      >
        <span className="text-xs font-medium opacity-80">Klik untuk pilih warna</span>
        <span className="font-mono text-2xl font-bold tracking-wider">{hex}</span>
        <input
          type="color"
          value={hex}
          onChange={(event) => onNativePick(event.target.value.toUpperCase())}
          aria-label="Pilih warna"
          className="sr-only"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {supportsEyeDropper && (
          <button
            type="button"
            onClick={onPickFromScreen}
            className="border-line-light bg-base-primary text-ink-primary hover:bg-base-secondary flex-1 cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition"
          >
            Ambil dari Layar
          </button>
        )}
        <button
          type="button"
          onClick={onPickRandom}
          className="border-line-light bg-base-primary text-ink-primary hover:bg-base-secondary flex-1 cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition"
        >
          Warna Acak
        </button>
      </div>
    </div>
  );
}
