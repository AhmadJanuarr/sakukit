import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/Button";
import { FormatBytes } from "@/shared/utils/format-bytes";

interface BackgroundRemoverCardProps {
  fileName: string;
  fileSize: number;
  isProcessing: boolean;
  onClearFile: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function BackgroundRemoverCard({
  fileName,
  fileSize,
  isProcessing,
  onClearFile,
  children,
  footer,
}: BackgroundRemoverCardProps) {
  return (
    <section className="flex flex-1 flex-col justify-between pt-6">
      <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
        <header className="border-line-strong flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 text-xs">
          <p className="min-w-0 truncate" title={fileName}>
            <span>{fileName}</span> · {FormatBytes(fileSize)}
          </p>
          <Button type="button" variant="destructive" size="xs" onClick={onClearFile} disabled={isProcessing}>
            Hapus gambar
          </Button>
        </header>

        <div className="p-4">{children}</div>

        {footer}
      </div>
    </section>
  );
}
