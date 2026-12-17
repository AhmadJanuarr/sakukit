import { type ChangeEvent, type DragEvent, useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import type { SplitConfig, SplitPdfResult } from "../types";
import { sanitizeFileName, splitPdf } from "../utils/pdf-splitter";
import { buildSplitPlan, createDefaultConfig, getCoveredPages } from "../utils/split-plan";
import { usePdfDocument } from "./usePdfDocument";
import { validatePDFFiles } from "@/shared/utils/pdf-file-validation";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // sesuaikan jika validatePDFFiles memakai satuan lain
const getDefaultOutputName = (file: File) =>
  `${sanitizeFileName(file.name.replace(/\.pdf$/i, ""), "dokumen")}-potongan`;

function notifyRejection(fileName: string, reason: string) {
  if (reason === "unsupported-format") toast.error(`${fileName}: Hanya berkas PDF yang didukung`);
  else if (reason === "file-too-large") toast.error(`${fileName}: Ukuran file melebihi batas`);
  else toast.warning("Hanya satu berkas PDF yang bisa dipotong sekaligus");
}

export const usePdfSplit = () => {
  const [file, setFile] = useState<File | null>(null);
  const [config, setConfig] = useState<SplitConfig>(createDefaultConfig);
  const [outputName, setOutputName] = useState("potongan");
  const [isProcessing, setIsProcessing] = useState(false);

  const preview = usePdfDocument(file);
  const totalPages = preview.status === "ready" ? preview.pdf.numPages : 0;

  const plan = useMemo(() => buildSplitPlan(config, totalPages), [config, totalPages]);
  const highlightedPages = useMemo(() => getCoveredPages(config), [config]);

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
    setConfig(createDefaultConfig());
    setOutputName(getDefaultOutputName(nextFile));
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

  const clearFile = () => {
    if (isProcessing) return;
    setFile(null);
    setConfig(createDefaultConfig());
  };

  const updateConfig = useCallback((patch: Partial<SplitConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const togglePage = useCallback((page: number) => {
    setConfig((prev) => ({
      ...prev,
      selectedPages: prev.selectedPages.includes(page)
        ? prev.selectedPages.filter((selected) => selected !== page)
        : [...prev.selectedPages, page],
    }));
  }, []);

  const selectAllPages = () => updateConfig({ selectedPages: Array.from({ length: totalPages }, (_, i) => i + 1) });
  const clearSelectedPages = () => updateConfig({ selectedPages: [] });

  const split = async (): Promise<SplitPdfResult> => {
    if (!file) return { success: false, error: "Pilih file PDF terlebih dahulu" };
    if (!plan.ok) return { success: false, error: plan.error };

    setIsProcessing(true);
    try {
      return { success: true, ...(await splitPdf(file, plan.groups, outputName)) };
    } catch (error) {
      console.error("Error splitting PDF:", error);
      return { success: false, error: "PDF tidak dapat diproses. Pastikan file tidak rusak atau dikunci kata sandi." };
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    state: { file, preview, totalPages, config, plan, highlightedPages, outputName, isProcessing },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      clearFile,
      updateConfig,
      togglePage,
      selectAllPages,
      clearSelectedPages,
      setOutputName,
      split,
    },
  };
};

export type PdfSplitActions = ReturnType<typeof usePdfSplit>["actions"];
