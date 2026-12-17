import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { LuDownload, LuX } from "react-icons/lu";

interface QueueItemProps {
  fileName: string;
  thumbnailUrl: string;
  format: string;
  originalSize: string;
  compressedSize: string;
  savedPercentage: number;
  handleRemove?: () => void;
  handleDownloadSingle?: () => void;
}

export const QueueItem = ({
  fileName,
  thumbnailUrl,
  format,
  originalSize,
  compressedSize,
  savedPercentage,
  handleRemove,
  handleDownloadSingle,
}: QueueItemProps) => {
  const isCompressed = compressedSize !== "-";
  const isLarger = savedPercentage < 0;
  const barWidth = Math.min(100, Math.abs(savedPercentage));

  return (
    <div className="border-line-light hover:bg-base-accent/40 grid grid-cols-12 items-center gap-x-3 gap-y-3 border-b px-3 py-3 transition-colors sm:gap-4 sm:px-6 sm:py-4">
      {/* Thumbnail + nama file */}
      <div className="col-span-9 flex min-w-0 items-center gap-3 sm:col-span-4">
        <div className="bg-line-light size-11 shrink-0 overflow-hidden rounded-lg sm:size-12">
          <img src={thumbnailUrl} alt={`${fileName} thumbnail`} loading="lazy" className="size-full object-cover" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-sm font-medium" title={fileName}>
            {fileName}
          </span>
          <span className="bg-base-accent text-ink-accent border-line-light w-fit rounded border px-1.5 py-0.5 text-[10px] font-medium tracking-wide uppercase">
            {format}
          </span>
        </div>
      </div>

      {/* Aksi (mobile: di kanan atas, desktop: kolom paling kanan) */}
      <div className="col-span-3 flex items-center justify-end gap-2 sm:order-5 sm:col-span-2">
        {isCompressed && handleDownloadSingle && (
          <Button
            className="border"
            variant="outline"
            size="icon"
            onClick={handleDownloadSingle}
            aria-label={`Unduh ${fileName}`}
            title="Unduh"
          >
            <LuDownload />
          </Button>
        )}
        <Button
          className="border"
          variant="destructive"
          size="icon"
          onClick={handleRemove}
          aria-label={`Hapus ${fileName}`}
          title="Hapus"
        >
          <LuX />
        </Button>
      </div>

      {/* Ukuran: asli → hasil kompresi */}
      <div className="col-span-5 flex flex-col text-xs sm:order-2 sm:col-span-3 sm:text-sm">
        <span className="text-ink-secondary mb-0.5 text-[10px] tracking-wide uppercase sm:hidden">Ukuran</span>
        <span className={cn(isCompressed ? "text-ink-danger text-xs line-through" : "font-medium")}>
          {originalSize}
        </span>
        {isCompressed && <span className="text-ink-primary font-semibold">{compressedSize}</span>}
      </div>

      {/* Persentase hemat + progress bar */}
      <div className="col-span-7 w-full sm:order-4 sm:col-span-3 sm:pr-2">
        {isCompressed ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-secondary text-[10px] tracking-wide uppercase sm:hidden">Hemat</span>
              <span
                className={cn("text-sm font-semibold tabular-nums", isLarger ? "text-ink-danger" : "text-ink-primary")}
              >
                {isLarger ? `${Math.abs(savedPercentage)}% lebih besar` : `-${savedPercentage}%`}
              </span>
            </div>
            <div
              className="bg-line-strong h-1.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={barWidth}
              aria-label={isLarger ? "Ukuran bertambah" : "Ukuran dihemat"}
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  isLarger ? "bg-ink-danger" : "bg-ink-accent",
                )}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-ink-secondary text-xs">Menunggu kompresi…</span>
        )}
      </div>
    </div>
  );
};
