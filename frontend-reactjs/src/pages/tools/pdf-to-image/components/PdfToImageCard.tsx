import type { ReactNode } from "react";
import { FormatBytes } from "@/shared/utils/format-bytes";
import { Button } from "@/shared/components/ui/Button";

interface PdfToImageCardProps {
  fileName: string;
  fileSize: number;
  pageCount: number;
  isBusy: boolean;
  onClearFile: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function PdfToImageCard({
  fileName,
  fileSize,
  pageCount,
  isBusy,
  onClearFile,
  children,
  footer,
}: PdfToImageCardProps) {
  return (
    <section className="flex flex-1 flex-col justify-between pt-6">
      <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
        <header className="border-line-strong flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 text-xs">
          <p className="min-w-0 truncate" title={fileName}>
            <span>{fileName}</span> · {FormatBytes(fileSize)}
            {pageCount > 0 && ` · ${pageCount} halaman`}
          </p>
          <Button type="button" variant="destructive" size="sm" onClick={onClearFile} disabled={isBusy}>
            Hapus file
          </Button>
        </header>

        {children}

        {footer}
      </div>
    </section>
  );
}
