import { Button } from "@/shared/components/ui/Button";
import { FormatBytes } from "@/shared/utils/format-bytes";

interface BackgroundActionBarProps {
  status: "idle" | "processing" | "ready" | "error";
  resultSize: number | null;
  onDownload: () => void;
}

export function BackgroundActionBar({ status, resultSize, onDownload }: BackgroundActionBarProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
      <p className="text-ink-secondary text-xs">
        {status === "processing" && "Sedang memproses gambar di browser…"}
        {status === "ready" && resultSize !== null && `Siap diunduh · PNG Transparan (${FormatBytes(resultSize)})`}
        {status === "error" && "Terjadi kesalahan saat memproses gambar."}
      </p>
      <Button type="button" variant="secondary" size="sm" onClick={onDownload} disabled={status !== "ready"}>
        Unduh PNG Transparan
      </Button>
    </div>
  );
}
