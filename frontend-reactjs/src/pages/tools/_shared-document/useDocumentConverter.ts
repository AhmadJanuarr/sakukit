import { type ChangeEvent, type DragEvent, useCallback, useState } from "react";
import JSZip from "jszip";
import { toast } from "sonner";
import { ClientFetching } from "@/shared/utils/api";
import { DownloadBlob } from "@/shared/utils/download-file";

export const MAX_DOCUMENT_FILES = 5;

export type DocumentConvertStatus = "idle" | "converting" | "success" | "error";

export interface DocumentConvertItemResult {
  status: DocumentConvertStatus;
  error?: string;
  resultBlob?: Blob;
  resultFileName?: string;
}

export interface DocumentConverterConfig {
  endpoint: string;
  acceptedExtensions: string[];
  acceptedMimeTypes?: string[];
  outputExtension: string;
  zipFileName: string;
  sourceLabel: string;
  targetLabel: string;
}

export function getDocumentFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function buildOutputFileName(originalName: string, outputExtension: string): string {
  const baseName = originalName.replace(/\.[^.]+$/, "");
  const ext = outputExtension.startsWith(".") ? outputExtension : `.${outputExtension}`;
  return `${baseName || "document"}${ext}`;
}

function isAcceptedFile(file: File, config: DocumentConverterConfig): boolean {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = config.acceptedExtensions.some((ext) => lowerName.endsWith(ext.toLowerCase()));
  const hasValidMime = config.acceptedMimeTypes?.includes(file.type) ?? false;
  return hasValidExt || hasValidMime;
}

export function useDocumentConverter(config: DocumentConverterConfig) {
  const [files, setFiles] = useState<File[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [resultsByKey, setResultsByKey] = useState<Record<string, DocumentConvertItemResult>>({});

  const selectFiles = useCallback(
    (incomingFiles: File[]) => {
      const validFiles = incomingFiles.filter((f) => isAcceptedFile(f, config));
      if (validFiles.length < incomingFiles.length) {
        toast.error(`Beberapa file diabaikan karena bukan format ${config.sourceLabel}.`);
      }
      if (validFiles.length === 0) return;

      const existingKeys = new Set(files.map(getDocumentFileKey));
      const uniqueNew = validFiles.filter((f) => !existingKeys.has(getDocumentFileKey(f)));

      const remainingSlots = MAX_DOCUMENT_FILES - files.length;
      if (remainingSlots <= 0) {
        toast.error(`Maksimal ${MAX_DOCUMENT_FILES} file per konversi.`);
        return;
      }

      if (uniqueNew.length > remainingSlots) {
        toast.error(`Maksimal ${MAX_DOCUMENT_FILES} file. Hanya ${remainingSlots} file yang ditambahkan.`);
      }

      const toAdd = uniqueNew.slice(0, remainingSlots);
      if (toAdd.length === 0) return;

      setFiles((prev) => [...prev, ...toAdd]);
    },
    [files, config],
  );

  const handleEventDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const droppedFiles = Array.from(e.dataTransfer?.files ?? []);
      if (droppedFiles.length > 0) {
        selectFiles(droppedFiles);
      }
    },
    [selectFiles],
  );

  const handleFileInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files ?? []);
      if (selectedFiles.length > 0) {
        selectFiles(selectedFiles);
      }
      e.target.value = "";
    },
    [selectFiles],
  );

  const removeFile = useCallback(
    (index: number) => {
      const target = files[index];
      setFiles((prev) => prev.filter((_, i) => i !== index));
      if (target) {
        const key = getDocumentFileKey(target);
        setResultsByKey((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    },
    [files],
  );

  const clearAllFiles = useCallback(() => {
    setFiles([]);
    setResultsByKey({});
  }, []);

  const convertFiles = useCallback(async () => {
    if (files.length === 0 || isConverting) return;

    setIsConverting(true);
    let successCount = 0;

    for (const file of files) {
      const key = getDocumentFileKey(file);
      setResultsByKey((prev) => ({
        ...prev,
        [key]: { status: "converting" },
      }));

      const formData = new FormData();
      formData.append("file", file);

      try {
        const blob = await ClientFetching<Blob>(config.endpoint, {
          method: "POST",
          body: formData,
          responseType: "blob",
        });

        const outputName = buildOutputFileName(file.name, config.outputExtension);
        setResultsByKey((prev) => ({
          ...prev,
          [key]: {
            status: "success",
            resultBlob: blob,
            resultFileName: outputName,
          },
        }));
        successCount += 1;
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : `Gagal mengonversi ${config.sourceLabel} ke ${config.targetLabel}. Silakan coba lagi.`;
        setResultsByKey((prev) => ({
          ...prev,
          [key]: {
            status: "error",
            error: message,
          },
        }));
      }
    }

    setIsConverting(false);

    if (successCount === files.length) {
      toast.success(`${successCount} ${config.sourceLabel} berhasil dikonversi ke ${config.targetLabel}!`);
    } else if (successCount > 0) {
      toast.warning(`${successCount} dari ${files.length} file berhasil dikonversi.`);
    } else {
      toast.error(`Konversi ${config.sourceLabel} ke ${config.targetLabel} gagal.`);
    }
  }, [files, isConverting, config]);

  const downloadSingleResult = useCallback(
    (fileKey: string) => {
      const result = resultsByKey[fileKey];
      if (!result?.resultBlob || !result.resultFileName) return;
      DownloadBlob(result.resultBlob, result.resultFileName);
    },
    [resultsByKey],
  );

  const downloadAllResults = useCallback(async () => {
    const successful = files
      .map((f) => resultsByKey[getDocumentFileKey(f)])
      .filter((r): r is Required<Pick<DocumentConvertItemResult, "resultBlob" | "resultFileName">> & DocumentConvertItemResult =>
        Boolean(r?.status === "success" && r.resultBlob && r.resultFileName),
      );

    if (successful.length === 0) return;

    if (successful.length === 1) {
      DownloadBlob(successful[0].resultBlob, successful[0].resultFileName);
      return;
    }

    const zip = new JSZip();
    const usedNames = new Set<string>();
    const extRegex = new RegExp(`\\${config.outputExtension}$`, "i");

    for (const item of successful) {
      let fileName = item.resultFileName;
      let counter = 1;
      while (usedNames.has(fileName)) {
        const base = item.resultFileName.replace(extRegex, "");
        fileName = `${base} (${counter})${config.outputExtension}`;
        counter += 1;
      }
      usedNames.add(fileName);
      zip.file(fileName, item.resultBlob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    DownloadBlob(zipBlob, config.zipFileName);
  }, [files, resultsByKey, config]);

  return {
    state: {
      files,
      isConverting,
      resultsByKey,
    },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      convertFiles,
      downloadSingleResult,
      downloadAllResults,
      removeFile,
      clearAllFiles,
    },
  };
}
