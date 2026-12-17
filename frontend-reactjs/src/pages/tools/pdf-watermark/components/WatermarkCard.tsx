import type { ReactNode } from "react";
import { FormatBytes } from "@/shared/utils/format-bytes";

interface WatermarkCardProps {
  fileName: string;
  fileSize: number;
  isProcessing: boolean;
  onClearFile: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function WatermarkCard({ fileName, fileSize, isProcessing, onClearFile, children, footer }: WatermarkCardProps) {
  return (
    <section className="flex flex-1 flex-col justify-between pt-6">
      <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
        <header className="border-line-strong flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 text-xs">
          <p className="min-w-0 truncate" title={fileName}>
            <span>{fileName}</span> · {FormatBytes(fileSize)}
          </p>
          <button
            type="button"
            onClick={onClearFile}
            disabled={isProcessing}
            className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-50"
          >
            Hapus file
          </button>
        </header>
        <div className="grid gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_380px]">{children}</div>
        {footer}
      </div>
    </section>
  );
}
