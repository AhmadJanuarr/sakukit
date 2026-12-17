import { Button } from "@/shared/components/ui/Button";
import { LuDownload, LuFileText, LuTrash2 } from "react-icons/lu";
import { type CompressPDFItemResult, getFileKey } from "../hooks/usePdfCompress";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface PdfFileItemProps {
  file: File;
  fileKey: string;
  result?: CompressPDFItemResult;
  isDisabled: boolean;
  onRemove: () => void;
  onDownload: () => void;
}

const PdfFileItem = ({ file, result, isDisabled, onRemove, onDownload }: PdfFileItemProps) => {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <LuFileText aria-hidden="true" className="text-ink-accent mt-0.5 size-4 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-ink-primary truncate text-sm font-medium" title={file.name}>
            {file.name}
          </p>

          <div className="text-ink-secondary mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span>Awal: {formatFileSize(file.size)}</span>
            {result?.status === "success" && result.compressedSize !== undefined && (
              <>
                <span>→</span>
                <span className="text-ink-primary font-semibold">Akhir: {formatFileSize(result.compressedSize)}</span>
                <span className="text-ink-accent font-medium">
                  ({result.isAlreadyOptimal ? "Sudah optimal" : `Hemat ${result.savedPercentage}%`})
                </span>
              </>
            )}
          </div>

          {result?.status === "error" && result.error && <p className="mt-1 text-xs text-red-600">{result.error}</p>}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {result?.status === "success" && (
          <Button type="button" variant="secondary" size="sm" onClick={onDownload}>
            <LuDownload aria-hidden="true" className="size-4" />
            <span>Unduh</span>
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isDisabled}
          onClick={onRemove}
          aria-label={`Hapus ${file.name}`}
        >
          <LuTrash2 aria-hidden="true" className="text-ink-danger size-4" />
        </Button>
      </div>
    </li>
  );
};

interface SelectedPdfListProps {
  files: File[];
  maxFiles: number;
  resultsByKey: Record<string, CompressPDFItemResult>;
  isDisabled: boolean;
  onRemoveFile: (index: number) => void;
  onClearAll: () => void;
  onDownloadSingle: (fileKey: string) => void;
}

export const SelectedPdfList = ({
  files,
  maxFiles,
  resultsByKey,
  isDisabled,
  onRemoveFile,
  onClearAll,
  onDownloadSingle,
}: SelectedPdfListProps) => {
  return (
    <div className="border-line-strong bg-base-secondary rounded-sm border">
      <div className="bg-base-primary border-line-light mb-3 flex items-center justify-between gap-2 border-b p-4">
        <p className="text-ink-primary text-xs">
          Berkas terpilih ({files.length}/{maxFiles})
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-ink-danger"
          disabled={isDisabled}
          onClick={onClearAll}
        >
          Hapus semua
        </Button>
      </div>

      <ul className="divide-line-light divide-y p-4">
        {files.map((file, index) => {
          const fileKey = getFileKey(file);

          return (
            <PdfFileItem
              key={fileKey}
              file={file}
              fileKey={fileKey}
              result={resultsByKey[fileKey]}
              isDisabled={isDisabled}
              onRemove={() => onRemoveFile(index)}
              onDownload={() => onDownloadSingle(fileKey)}
            />
          );
        })}
      </ul>
    </div>
  );
};
