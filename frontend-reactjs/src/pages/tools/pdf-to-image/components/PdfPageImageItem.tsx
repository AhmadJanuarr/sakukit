import { FormatBytes } from "@/shared/utils/format-bytes";
import type { ImageOutputFormat, RenderedPageImage } from "../types";
import { Button } from "@/shared/components/ui/Button";

interface PdfPageImageItemProps {
  page: RenderedPageImage;
  format: ImageOutputFormat;
  disabled: boolean;
  onDownload: (page: RenderedPageImage) => void;
}

export function PdfPageImageItem({ page, format, disabled, onDownload }: PdfPageImageItemProps) {
  const ext = format === "jpeg" ? "JPG" : "PNG";

  return (
    <li className="border-line-light bg-base-primary flex flex-col overflow-hidden rounded-lg border">
      <div className="bg-base-secondary relative aspect-3/4 w-full overflow-hidden">
        <img src={page.previewUrl} alt={`Halaman ${page.pageNumber}`} className="h-full w-full object-contain p-2" />
        <span className="bg-ink-primary/80 text-base-primary absolute top-2 left-2 rounded px-1.5 py-0.5 text-[10px] font-medium">
          Hal. {page.pageNumber}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 p-2.5">
        <span className="text-ink-secondary text-[11px]">
          {ext} · {FormatBytes(page.blob.size)}
        </span>
        <Button variant="secondary" size="sm" type="button" onClick={() => onDownload(page)} disabled={disabled}>
          Unduh
        </Button>
      </div>
    </li>
  );
}
