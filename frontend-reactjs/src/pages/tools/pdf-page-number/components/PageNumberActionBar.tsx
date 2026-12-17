import { Button } from "@/shared/components/ui/Button";

interface PageNumberActionBarProps {
  outputName: string;
  isProcessing: boolean;
  onOutputNameChange: (name: string) => void;
  onApply: () => void;
}

export function PageNumberActionBar({
  outputName,
  isProcessing,
  onOutputNameChange,
  onApply,
}: PageNumberActionBarProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center gap-3 border-t px-4 py-3">
      <label className="text-ink-secondary flex min-w-0 flex-1 items-center gap-2 text-xs">
        <span className="shrink-0">Nama hasil</span>
        <input
          type="text"
          value={outputName}
          disabled={isProcessing}
          onChange={(event) => onOutputNameChange(event.target.value)}
          className="min-w-0 flex-1 rounded border px-3 py-1.5 text-sm disabled:opacity-50"
        />
      </label>
      <Button type="button" size="sm" onClick={onApply} disabled={isProcessing}>
        {isProcessing ? "Memproses…" : "Terapkan Nomor Halaman"}
      </Button>
    </div>
  );
}
