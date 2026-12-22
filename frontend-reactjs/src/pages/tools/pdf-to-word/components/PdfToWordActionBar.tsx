import { LuDownload, LuLoader, LuRefreshCw } from "react-icons/lu";
import { Button } from "@/shared/components/ui/Button";

interface PdfToWordActionBarProps {
  isConverting: boolean;
  hasSuccess: boolean;
  successCount: number;
  onConvert: () => void;
  onDownloadAll: () => void;
  onReset: () => void;
}

export function PdfToWordActionBar({
  isConverting,
  hasSuccess,
  successCount,
  onConvert,
  onDownloadAll,
  onReset,
}: PdfToWordActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5">
      {hasSuccess ? (
        <>
          <Button type="button" variant="outline" onClick={onReset}>
            <LuRefreshCw aria-hidden="true" className="size-4" />
            <span>Konversi File Lain</span>
          </Button>
          <Button type="button" onClick={onDownloadAll}>
            <LuDownload aria-hidden="true" className="size-4" />
            <span>{successCount > 1 ? "Unduh Semua (.zip)" : "Unduh Word (.docx)"}</span>
          </Button>
        </>
      ) : (
        <Button type="button" size="sm" onClick={onConvert} disabled={isConverting}>
          {isConverting && <LuLoader aria-hidden="true" className="size-4 animate-spin" />}
          <span>{isConverting ? "Mengonversi ke Word..." : "Konversi ke Word"}</span>
        </Button>
      )}
    </div>
  );
}
