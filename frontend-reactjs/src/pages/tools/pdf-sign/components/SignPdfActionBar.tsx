import { Button } from "@/shared/components/ui/Button";

interface SignPdfActionBarProps {
  outputName: string;
  isProcessing: boolean;
  canSign: boolean;
  onOutputNameChange: (name: string) => void;
  onSign: () => void;
}

export function SignPdfActionBar({
  outputName,
  isProcessing,
  canSign,
  onOutputNameChange,
  onSign,
}: SignPdfActionBarProps) {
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
      <Button type="button" variant="secondary" size="sm" onClick={onSign} disabled={isProcessing || !canSign}>
        {isProcessing ? "Memproses…" : "Terapkan & Unduh PDF"}
      </Button>
    </div>
  );
}
