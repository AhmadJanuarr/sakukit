import { Button } from "@/shared/components/ui/Button";

interface WatermarkActionBarProps {
  outputName: string;
  isProcessing: boolean;
  canApply: boolean;
  onOutputNameChange: (name: string) => void;
  onApply: () => void;
}

export function WatermarkActionBar({
  outputName,
  isProcessing,
  canApply,
  onOutputNameChange,
  onApply,
}: WatermarkActionBarProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center gap-3 border-t px-4 py-3">
      <label className="text-ink-secondary flex min-w-0 flex-1 items-center gap-2 text-xs">
        <span className="shrink-0">Nama hasil</span>
        <input
          type="text"
          value={outputName}
          disabled={isProcessing}
          onChange={(event) => onOutputNameChange(event.target.value)}
          className="border-line-strong min-w-0 flex-1 rounded border px-3 py-1.5 text-sm disabled:opacity-50"
        />
      </label>
      <Button type="button" variant="default" size="sm" onClick={onApply} disabled={isProcessing || !canApply}>
        {isProcessing ? "Memproses…" : "Terapkan Watermark"}
      </Button>
    </div>
  );
}
