import { FormatBytes } from "@/shared/utils/format-bytes";
import type { ImageItem } from "../types";

interface ImageCardItemProps {
  item: ImageItem;
  index: number;
  total: number;
  isProcessing: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
}

export function ImageCardItem({ item, index, total, isProcessing, onMove, onRemove }: ImageCardItemProps) {
  return (
    <li className="border-line-light bg-base-primary flex flex-col overflow-hidden rounded-lg border">
      <div className="bg-base-secondary relative aspect-3/4 w-full overflow-hidden">
        <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-contain p-2" />
        <span className="bg-ink-primary/80 text-base-primary absolute top-2 left-2 rounded px-1.5 py-0.5 text-[10px] font-medium">
          Hal. {index + 1}
        </span>
      </div>

      <div className="flex flex-col gap-2 p-2.5">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium" title={item.file.name}>
            {item.file.name}
          </p>
          <p className="text-ink-secondary text-[11px]">{FormatBytes(item.file.size)}</p>
        </div>

        <div className="flex items-center justify-between gap-1">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onMove(index, -1)}
              disabled={isProcessing || index === 0}
              aria-label={`Geser ${item.file.name} ke kiri`}
              className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => onMove(index, 1)}
              disabled={isProcessing || index === total - 1}
              aria-label={`Geser ${item.file.name} ke kanan`}
              className="text-ink-secondary hover:text-ink-primary cursor-pointer rounded border px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              →
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            disabled={isProcessing}
            aria-label={`Hapus ${item.file.name}`}
            className="text-ink-secondary cursor-pointer rounded border px-2 py-1 text-xs hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ✕
          </button>
        </div>
      </div>
    </li>
  );
}
