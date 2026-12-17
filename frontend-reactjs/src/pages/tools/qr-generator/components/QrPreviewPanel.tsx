import { Button } from "@/shared/components/ui/Button";

interface QrPreviewPanelProps {
  previewUrl: string;
  hasText: boolean;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
}

export function QrPreviewPanel({ previewUrl, hasText, onDownloadPng, onDownloadSvg }: QrPreviewPanelProps) {
  return (
    <div className="border-line-light bg-base-primary flex flex-col items-center justify-between gap-4 rounded-xl border p-4">
      <div className="flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden rounded-lg border bg-white p-3">
        {hasText && previewUrl ? (
          <img src={previewUrl} alt="Preview Kode QR" className="h-full w-full object-contain" />
        ) : (
          <p className="text-ink-secondary text-center text-xs">Masukkan teks atau URL untuk melihat kode QR</p>
        )}
      </div>

      <div className="flex w-full gap-2">
        <Button
          type="button"
          className="flex-1"
          variant="secondary"
          size="sm"
          onClick={onDownloadPng}
          disabled={!hasText || !previewUrl}
        >
          Unduh PNG
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onDownloadSvg}
          disabled={!hasText || !previewUrl}
        >
          Unduh SVG
        </Button>
      </div>
    </div>
  );
}
