import { Button } from "@/shared/components/ui/Button";
import { useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";

interface PdfPreviewDialogProps {
  file: File;
  onClose: () => void;
}
export const PdfPreviewDialog = ({ file, onClose }: PdfPreviewDialogProps) => {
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
