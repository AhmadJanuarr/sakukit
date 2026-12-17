import { type ChangeEvent, type DragEvent, useCallback, useState } from "react";
import { toast } from "sonner";
import { validatePDFFiles } from "@/shared/utils/pdf-file-validation";
import type { PageNumberConfig, PageNumberResult } from "../types";
import { applyPdfPageNumbers, sanitizeFileName } from "../utils/pdf-page-number";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const DEFAULT_CONFIG: PageNumberConfig = {
  position: "bottom-center",
  format: "number",
  startFrom: 1,
  skipFirstPage: false,
  fontSize: 12,
  color: "#374151",
};

function notifyRejection(fileName: string, reason: string) {
  if (reason === "unsupported-format") toast.error(`${fileName}: Hanya berkas PDF yang didukung`);
  else if (reason === "file-too-large") toast.error(`${fileName}: Ukuran file melebihi 10 MB`);
  else toast.warning("Hanya satu berkas PDF yang bisa diproses sekaligus");
}

export const usePdfPageNumber = () => {
  const [file, setFile] = useState<File | null>(null);
  const [config, setConfig] = useState<PageNumberConfig>(DEFAULT_CONFIG);
  const [outputName, setOutputName] = useState("dokumen-bernomor");
  const [isProcessing, setIsProcessing] = useState(false);

  const addFiles = (incoming: File[]) => {
    if (isProcessing) return;

    const { acceptedFiles, rejectedFiles } = validatePDFFiles(incoming, [], {
      maxFiles: 1,
      maxFileSize: MAX_FILE_SIZE,
    });
    rejectedFiles.forEach(({ file: rejected, reason }) => notifyRejection(rejected.name, reason));

    const [nextFile] = acceptedFiles;
    if (!nextFile) return;

    setFile(nextFile);
    setOutputName(`${sanitizeFileName(nextFile.name.replace(/\.pdf$/i, ""), "dokumen")}-bernomor`);
  };

  const handleEventDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    addFiles(Array.from(event.dataTransfer.files));
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = "";
    addFiles(selectedFiles);
  };

  const clearFile = useCallback(() => {
    if (isProcessing) return;
    setFile(null);
  }, [isProcessing]);

  const updateConfig = useCallback((patch: Partial<PageNumberConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const applyPageNumbers = async (): Promise<PageNumberResult> => {
    if (!file) return { success: false, error: "Pilih berkas PDF terlebih dahulu." };
    setIsProcessing(true);
    try {
      return await applyPdfPageNumbers(file, config, outputName);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    state: { file, config, outputName, isProcessing },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      clearFile,
      updateConfig,
      setOutputName,
      applyPageNumbers,
    },
  };
};
