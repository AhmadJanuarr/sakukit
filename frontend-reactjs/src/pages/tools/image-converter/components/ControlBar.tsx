import { Button, buttonVariants } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { LuArrowLeftRight, LuPlus, LuTrash2 } from "react-icons/lu";

export const ControlBar = ({
  isProcessing,
  onAddFiles,
  onProcess,
  onClearFiles,
  files,
}: {
  isProcessing: boolean;
  onProcess: () => void;
  onClearFiles: () => void;
  onAddFiles: (files: File[]) => void;
  files: File[];
}) => {
  return (
    <div className="p-2">
      <div className="border-line-strong bg-base-secondary text-ink-primary flex flex-col gap-3 rounded-xl border p-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-3">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <label
            htmlFor="file-upload"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer")}
          >
            <LuPlus />
            <span>Tambah Gambar</span>
          </label>
          <input
            className="hidden"
            type="file"
            multiple
            accept="image/*"
            id="file-upload"
            onChange={(event) => {
              const selectedFiles = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = "";
              if (selectedFiles.length > 0) onAddFiles(selectedFiles);
            }}
          />

          <Button
            variant="ghost"
            onClick={onClearFiles}
            size="sm"
            disabled={files.length === 0}
            className="text-ink-danger hover:text-ink-danger text-xs disabled:opacity-40"
          >
            <LuTrash2 />
            <span>Hapus Semua</span>
          </Button>
        </div>

        <div className="w-full sm:w-auto">
          <Button
            onClick={onProcess}
            disabled={isProcessing || files.length === 0}
            size="sm"
            className="w-full font-medium sm:w-auto"
          >
            <LuArrowLeftRight />
            <span>{isProcessing ? "Mengonversi..." : "Konversi"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
