import { LuDownload, LuFileText, LuLoader, LuTrash2 } from "react-icons/lu";
import { Button } from "@/shared/components/ui/Button";
import { FormatBytes } from "@/shared/utils/format-bytes";
import { type DocumentConvertItemResult, getDocumentFileKey } from "./useDocumentConverter";

interface DocumentConverterFileListProps {
  files: File[];
  maxFiles: number;
  resultsByKey: Record<string, DocumentConvertItemResult>;
  isDisabled: boolean;
  onRemoveFile: (index: number) => void;
  onClearAll: () => void;
  onDownloadSingle: (fileKey: string) => void;
}

export function DocumentConverterFileList({
  files,
  maxFiles,
  resultsByKey,
  isDisabled,
  onRemoveFile,
  onClearAll,
  onDownloadSingle,
}: DocumentConverterFileListProps) {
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
          const fileKey = getDocumentFileKey(file);
          const result = resultsByKey[fileKey];
          const isConverting = result?.status === "converting";
          const isSuccess = result?.status === "success";
          const isError = result?.status === "error";

          return (
            <li key={fileKey} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <LuFileText aria-hidden="true" className="text-ink-accent mt-0.5 size-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-ink-primary truncate text-sm font-medium" title={file.name}>
                    {file.name}
                  </p>

                  <div className="text-ink-secondary mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span>Ukuran: {FormatBytes(file.size)}</span>
                    {isConverting && (
                      <span className="text-ink-accent inline-flex items-center gap-1 font-medium">
                        <LuLoader aria-hidden="true" className="size-3 animate-spin" />
                        Mengonversi...
                      </span>
                    )}
                    {isSuccess && result.resultFileName && (
                      <>
                        <span>→</span>
                        <span className="text-ink-primary font-semibold">{result.resultFileName}</span>
                      </>
                    )}
                  </div>

                  {isError && result.error && <p className="mt-1 text-xs text-red-600">{result.error}</p>}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {isSuccess && (
                  <Button type="button" variant="secondary" size="sm" onClick={() => onDownloadSingle(fileKey)}>
                    <LuDownload aria-hidden="true" className="size-4" />
                    <span>Unduh</span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isDisabled}
                  onClick={() => onRemoveFile(index)}
                  aria-label={`Hapus ${file.name}`}
                  title="Hapus file"
                >
                  <LuTrash2 aria-hidden="true" className="text-ink-danger size-4" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
