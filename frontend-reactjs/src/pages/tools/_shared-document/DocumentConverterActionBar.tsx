import { LuDownload, LuLoader, LuRefreshCw } from "react-icons/lu";
import { Button } from "@/shared/components/ui/Button";

interface DocumentConverterActionBarProps {
  isConverting: boolean;
  hasSuccess: boolean;
  successCount: number;
  targetLabel: string;
  outputExtension: string;
  onConvert: () => void;
  onDownloadAll: () => void;
  onReset: () => void;
}

export function DocumentConverterActionBar({
  isConverting,
  hasSuccess,
  successCount,
  targetLabel,
  outputExtension,
  onConvert,
  onDownloadAll,
  onReset,
}: DocumentConverterActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5">
      {hasSuccess ? (
        <>
          <Button type="button" variant="outline" size="sm" onClick={onReset}>
            <LuRefreshCw aria-hidden="true" className="size-4" />
            <span>Konversi File Lain</span>
          </Button>
          <Button type="button" size="sm" onClick={onDownloadAll}>
            <LuDownload aria-hidden="true" className="size-4" />
            <span>{successCount > 1 ? "Unduh Semua (.zip)" : `Unduh ${targetLabel} (${outputExtension})`}</span>
          </Button>
        </>
      ) : (
        <Button type="button" size="sm" onClick={onConvert} disabled={isConverting}>
          {isConverting && <LuLoader aria-hidden="true" className="size-4 animate-spin" />}
          <span>{isConverting ? `Mengonversi ke ${targetLabel}...` : `Konversi ke ${targetLabel}`}</span>
        </Button>
      )}
    </div>
  );
}
