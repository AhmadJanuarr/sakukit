import { FormatBytes } from "@/shared/utils/format-bytes";
import { type FormEvent, useState } from "react";

interface PdfSplitItemProps {
  file: File;
  index: number;
  disabled: boolean;
  onSplit: (file: File, pageRange: string) => void;
  onRemove: (index: number) => void;
}

export function PdfSplitItem({ file, index, disabled, onSplit, onRemove }: PdfSplitItemProps) {
  const [pageRange, setPageRange] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSplit(file, pageRange);
  };

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-3 overflow-hidden">
        <span className="bg-base-accent text-ink-accent flex size-6 shrink-0 items-center justify-center rounded-full text-xs">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-ink-accent truncate text-sm font-semibold tracking-wide" title={file.name}>
            {file.name}
          </p>
          <p className="text-ink-secondary text-xs">{FormatBytes(file.size)}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={pageRange}
          onChange={(event) => setPageRange(event.target.value)}
          placeholder="Halaman: 1-3, 5"
          aria-label={`Halaman yang diambil dari ${file.name}`}
          disabled={disabled}
          className="w-36 rounded border px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={disabled}
          className="text-ink-tertiary hover:text-ink-primary text-xs font-medium disabled:opacity-50"
        >
          Potong
        </button>
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={disabled}
          className="text-ink-tertiary hover:text-ink-primary text-xs font-medium disabled:opacity-50"
          aria-label={`Hapus ${file.name}`}
        >
          Hapus
        </button>
      </form>
    </li>
  );
}
