import { useEffect, useState } from "react";

interface ColorFormatListProps {
  hex: string;
  rgbText: string;
  hslText: string;
  onHexCommit: (raw: string) => void;
  onCopy: (label: string, value: string) => void;
}

export function ColorFormatList({
  hex,
  rgbText,
  hslText,
  onHexCommit,
  onCopy,
}: ColorFormatListProps) {
  const [hexDraft, setHexDraft] = useState(hex);

  useEffect(() => {
    setHexDraft(hex);
  }, [hex]);

  const formats = [
    { label: "RGB", value: rgbText },
    { label: "HSL", value: hslText },
  ];

  return (
    <div className="space-y-2.5">
      <div className="border-line-light bg-base-primary flex items-center gap-2 rounded-lg border px-3 py-2">
        <span className="text-ink-secondary w-10 text-xs font-semibold">HEX</span>
        <input
          type="text"
          value={hexDraft}
          onChange={(event) => {
            const val = event.target.value;
            setHexDraft(val);
            onHexCommit(val);
          }}
          onBlur={() => setHexDraft(hex)}
          aria-label="Nilai HEX"
          className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
        />
        <button
          type="button"
          onClick={() => onCopy("HEX", hex)}
          className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-2.5 py-1 text-xs font-medium"
        >
          Salin
        </button>
      </div>

      {formats.map((item) => (
        <div
          key={item.label}
          className="border-line-light bg-base-primary flex items-center gap-2 rounded-lg border px-3 py-2"
        >
          <span className="text-ink-secondary w-10 text-xs font-semibold">{item.label}</span>
          <code className="min-w-0 flex-1 truncate font-mono text-sm">{item.value}</code>
          <button
            type="button"
            onClick={() => onCopy(item.label, item.value)}
            className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-2.5 py-1 text-xs font-medium"
          >
            Salin
          </button>
        </div>
      ))}
    </div>
  );
}
