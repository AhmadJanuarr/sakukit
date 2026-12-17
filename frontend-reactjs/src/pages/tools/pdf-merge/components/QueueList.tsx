import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { FormatBytes } from "@/shared/utils/format-bytes";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { LuArrowDown, LuArrowUp, LuFileText, LuGripVertical, LuSearch, LuX } from "react-icons/lu";

export interface QueueListProps {
  files: File[];
  onReorderFile: (fromIndex: number, toIndex: number) => void;
  onMoveFile: (index: number, direction: -1 | 1) => void;
  onRemoveFile: (file: File) => void;
  onClearFiles?: () => void;
}

interface PdfPreviewDialogProps {
  file: File;
  onClose: () => void;
}

const PdfPreviewDialog = ({ file, onClose }: PdfPreviewDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto h-[88svh] w-[calc(100vw-2rem)] max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/45 sm:h-[min(80svh,52rem)] sm:w-[min(92vw,56rem)]"
    >
      <div className="bg-base-secondary border-line-strong shadow-card flex h-full flex-col rounded-lg border sm:rounded-xl">
        <div className="border-line-light flex min-h-16 items-center justify-between gap-3 border-b px-4 py-3 sm:gap-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-ink-secondary font-mono text-xs tracking-wide">PRATINJAU PDF</p>
            <h2 className="text-ink-primary truncate text-sm font-semibold" title={file.name}>
              {file.name}
            </h2>
          </div>
          <Button type="button" variant="outline" size="icon-sm" onClick={onClose} aria-label="Tutup pratinjau PDF">
            <LuX aria-hidden="true" />
          </Button>
        </div>
        <iframe title={`Pratinjau ${file.name}`} src={previewUrl} className="min-h-0 flex-1 bg-white" />
      </div>
    </dialog>
  );
};

const QueueListItemClasses = {
  base: "flex flex-wrap items-center gap-3 px-4 py-3 transition-colors sm:flex-nowrap",
  draggedOpacity: "opacity-50",
  dropTargetBg: "bg-base-accent ring-ink-accent ring-2 ring-inset",
};

const QueueListActionButtons = ({
  file,
  index,
  filesLength,
  onMoveFileUp,
  onMoveFileDown,
  onRemoveFile,
}: {
  file: File;
  index: number;
  filesLength: number;
  onMoveFileUp: () => void;
  onMoveFileDown: () => void;
  onRemoveFile: (file: File) => void;
}) => {
  return (
    <div className="ml-auto hidden items-center gap-1 sm:flex">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={index === 0}
        aria-label={`Pindahkan ${file.name} ke atas`}
        onClick={onMoveFileUp}
      >
        <LuArrowUp aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={index === filesLength - 1}
        aria-label={`Pindahkan ${file.name} ke bawah`}
        onClick={onMoveFileDown}
      >
        <LuArrowDown aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Hapus ${file.name}`}
        onClick={() => onRemoveFile(file)}
      >
        <LuX aria-hidden="true" />
      </Button>
    </div>
  );
};

export const QueueList = ({ files, onReorderFile, onMoveFile, onRemoveFile }: QueueListProps) => {
  const [draggedFile, setDraggedFile] = useState<File | null>(null);
  const [dropTarget, setDropTarget] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [isPressing, setIsPressing] = useState(false);
  const pressTimeout = useRef<number | null>(null);

  const totalBytes = files.reduce((total, file) => total + file.size, 0);

  const handleDragStart = (event: DragEvent, file: File) => {
    event.stopPropagation();
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", file.name);
    setDraggedFile(file);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDraggedFile(null);
    setDropTarget(null);
  };

  const handleDragOver = (event: DragEvent, file: File) => {
    if (!draggedFile) return;

    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";

    setDropTarget(file);
  };

  const handleDrop = (event: DragEvent, targetFile: File) => {
    if (!draggedFile) return;

    event.preventDefault();
    event.stopPropagation();

    const fromIndex = files.indexOf(draggedFile);
    const toIndex = files.indexOf(targetFile);

    if (fromIndex !== -1 && toIndex !== -1) {
      onReorderFile(fromIndex, toIndex);
    }

    handleDragEnd();
  };

  // Touch event handlers for mobile support
  const handleTouchStart = (event: React.TouchEvent, file: File) => {
    event.stopPropagation();
    event.preventDefault();

    setIsPressing(true);
    if (pressTimeout.current !== null) {
      clearTimeout(pressTimeout.current);
    }

    pressTimeout.current = window.setTimeout(() => {
      setIsPressing(false);
    }, 500);
  };

  const handleTouchMove = (event: React.TouchEvent, file: File) => {
    if (!draggedFile) return;

    event.preventDefault();
    event.stopPropagation();

    if (pressTimeout.current !== null) {
      clearTimeout(pressTimeout.current);
      pressTimeout.current = null;
    }

    setDropTarget(file);
  };

  const handleTouchEnd = (event: React.TouchEvent, targetFile: File) => {
    if (!draggedFile) return;

    event.preventDefault();
    event.stopPropagation();

    if (pressTimeout.current !== null) {
      clearTimeout(pressTimeout.current);
      pressTimeout.current = null;
    }

    const touchEnd = event.changedTouches[0];
    const swipeDistance = touchEnd.clientX - (event.targetTouches[0]?.clientX || touchEnd.clientX);

    if (Math.abs(swipeDistance) > 30) {
      const fromIndex = files.indexOf(draggedFile);
      const toIndex = files.indexOf(targetFile);

      if (fromIndex !== -1 && toIndex !== -1) {
        onReorderFile(fromIndex, toIndex);
      }
    }

    handleDragEnd();
  };

  const handleTouchCancel = (event: React.TouchEvent, file: File) => {
    if (!draggedFile) return;

    event.preventDefault();
    event.stopPropagation();

    if (pressTimeout.current !== null) {
      clearTimeout(pressTimeout.current);
      pressTimeout.current = null;
    }

    setDraggedFile(null);
    setDropTarget(null);
  };

  return (
    <div>
      <div className="border-line-strong text-ink-secondary flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-3 text-xs">
        <p className="text-ink-primary">
          {files.length} berkas · {FormatBytes(totalBytes)}
        </p>
        <p>Urutan berkas = urutan halaman hasil</p>
      </div>

      <ol className="divide-line-light divide-y">
        {files.map((file, index) => (
          <li
            key={`${file.name}:${file.size}:${file.lastModified}`}
            onDragOver={(event) => handleDragOver(event, file)}
            onDrop={(event) => handleDrop(event, file)}
            onTouchStart={(event) => handleTouchStart(event, file)}
            onTouchMove={(event) => handleTouchMove(event, file)}
            onTouchEnd={(event) => handleTouchEnd(event, file)}
            onTouchCancel={(event) => handleTouchCancel(event, file)}
            className={cn(
              QueueListItemClasses.base,
              draggedFile === file && QueueListItemClasses.draggedOpacity,
              dropTarget === file && draggedFile !== file && QueueListItemClasses.dropTargetBg,
            )}
          >
            <span
              aria-hidden="true"
              className="bg-base-accent text-ink-accent flex size-6 shrink-0 items-center justify-center rounded-full text-xs"
            >
              {index + 1}
            </span>

            <button
              type="button"
              draggable={files.length > 1}
              onDragStart={(event) => handleDragStart(event, file)}
              onDragEnd={handleDragEnd}
              aria-label={`Tarik untuk mengurutkan ${file.name}`}
              title="Tarik untuk mengubah urutan; atau gunakan tombol panah"
              className="text-ink-secondary hover:bg-base-accent hover:text-ink-accent focus-visible:outline-ink-accent flex size-11 shrink-0 cursor-grab items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
            >
              <LuGripVertical aria-hidden="true" className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => setPreviewFile(file)}
              aria-label={`Pratinjau ${file.name}`}
              title="Pratinjau PDF"
              className="border-line-strong text-ink-secondary hover:bg-base-accent hover:text-ink-accent focus-visible:outline-ink-accent group/preview relative flex h-11 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <LuFileText aria-hidden="true" className="size-5 transition-opacity group-hover/preview:opacity-0" />
              <LuSearch
                aria-hidden="true"
                className="absolute size-4 opacity-0 transition-opacity group-hover/preview:opacity-100"
              />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-ink-accent truncate text-sm font-semibold tracking-wide" title={file.name}>
                {file.name}
              </p>
              <p className="text-ink-secondary mt-1 text-xs">{FormatBytes(file.size)} </p>
            </div>

            <QueueListActionButtons
              file={file}
              index={index}
              filesLength={files.length}
              onMoveFileUp={() => onMoveFile(index, -1)}
              onMoveFileDown={() => onMoveFile(index, 1)}
              onRemoveFile={onRemoveFile}
            />
          </li>
        ))}
      </ol>
      {previewFile ? <PdfPreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} /> : null}
    </div>
  );
};
