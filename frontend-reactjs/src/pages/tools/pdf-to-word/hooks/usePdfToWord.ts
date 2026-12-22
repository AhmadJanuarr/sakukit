import { type ChangeEvent, type DragEvent, useCallback, useState } from "react";
import JSZip from "jszip";
import { toast } from "sonner";
import { ClientFetching } from "@/shared/utils/api";
import { DownloadBlob } from "@/shared/utils/download-file";

export const MAX_PDF_TO_WORD_FILES = 5;

export type PdfToWordStatus = "idle" | "converting" | "success" | "error";

export interface PdfToWordItemResult {
  status: PdfToWordStatus;
  error?: string;
  resultBlob?: Blob;
  resultFileName?: string;
}

export function getPdfToWordFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function buildDocxFileName(originalName: string): string {
  const baseName = originalName.replace(/\.pdf$/i, "");
  return `${baseName || "document"}.docx`;
}

function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export function usePdfToWord() {
  const [files, setFiles] = useState<File[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [resultsByKey, setResultsByKey] = useState<Record<string, PdfToWordItemResult>>({});

  const selectFiles = useCallback(
    (incomingFiles: File[]) => {
      const validPdfs = incomingFiles.filter(isPdfFile);
      if (validPdfs.length < incomingFiles.length) {
        toast.error("Beberapa file diabaikan karena bukan format PDF (.pdf).");
      }
      if (validPdfs.length === 0) return;

      const existingKeys = new Set(files.map(getPdfToWordFileKey));
      const uniqueNew = validPdfs.filter((f) => !existingKeys.has(getPdfToWordFileKey(f)));

      const remainingSlots = MAX_PDF_TO_WORD_FILES - files.length;
      if (remainingSlots <= 0) {
        toast.error(`Maksimal ${MAX_PDF_TO_WORD_FILES} file PDF per konversi.`);
        return;
      }

      if (uniqueNew.length > remainingSlots) {
        toast.error(`Maksimal ${MAX_PDF_TO_WORD_FILES} file PDF. Hanya ${remainingSlots} file yang ditambahkan.`);
      }

      const toAdd = uniqueNew.slice(0, remainingSlots);
      if (toAdd.length === 0) return;

      setFiles((prev) => [...prev, ...toAdd]);
    },
    [files],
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
        const key = getPdfToWordFileKey(target);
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

  const convertToWord = useCallback(async () => {
    if (files.length === 0 || isConverting) return;

    setIsConverting(true);
    let successCount = 0;

    for (const file of files) {
      const key = getPdfToWordFileKey(file);
      setResultsByKey((prev) => ({
        ...prev,
        [key]: { status: "converting" },
      }));

      const formData = new FormData();
      formData.append("file", file);

      try {
        const blob = await ClientFetching<Blob>("/document/pdf-to-word", {
          method: "POST",
          body: formData,
          responseType: "blob",
        });

        const outputName = buildDocxFileName(file.name);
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
          err instanceof Error && err.message ? err.message : "Gagal mengonversi PDF ke Word. Silakan coba lagi.";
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
      toast.success(`${successCount} PDF berhasil dikonversi ke Word!`);
    } else if (successCount > 0) {
      toast.warning(`${successCount} dari ${files.length} PDF berhasil dikonversi.`);
    } else {
      toast.error("Konversi PDF ke Word gagal.");
    }
  }, [files, isConverting]);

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
      .map((f) => resultsByKey[getPdfToWordFileKey(f)])
      .filter((r): r is Required<Pick<PdfToWordItemResult, "resultBlob" | "resultFileName">> & PdfToWordItemResult =>
        Boolean(r?.status === "success" && r.resultBlob && r.resultFileName),
      );

    if (successful.length === 0) return;

    if (successful.length === 1) {
      DownloadBlob(successful[0].resultBlob, successful[0].resultFileName);
      return;
    }

    const zip = new JSZip();
    const usedNames = new Set<string>();

    for (const item of successful) {
      let fileName = item.resultFileName;
      let counter = 1;
      while (usedNames.has(fileName)) {
        const base = item.resultFileName.replace(/\.docx$/i, "");
        fileName = `${base} (${counter}).docx`;
        counter += 1;
      }
      usedNames.add(fileName);
      zip.file(fileName, item.resultBlob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    DownloadBlob(zipBlob, "converted-word-files.zip");
  }, [files, resultsByKey]);

  return {
    state: {
      files,
      isConverting,
      resultsByKey,
    },
    actions: {
      selectFiles,
      handleEventDrop,
      handleFileInputChange,
      convertToWord,
      downloadSingleResult,
      downloadAllResults,
      removeFile,
      clearAllFiles,
    },
  };
}
