import { usePDFUploader } from "@/shared/hooks/usePDFUploader";
import { useState } from "react";
import { useMergePDFs } from "./useMergePDFs";
import { toast } from "sonner";

export const useMergePDF = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileOrder, setFileOrder] = useState<File[]>([]);
  const { mergePDFs, isMerging } = useMergePDFs();
  const { state, actions } = usePDFUploader({
    disabled: isProcessing,
  });
  const sourceFiles = state.files;
  const files = [
    ...fileOrder.filter((file) => sourceFiles.includes(file)),
    ...sourceFiles.filter((file) => !fileOrder.includes(file)),
  ];

  const mergeFiles = async () => {
    if (files.length < 2) {
      toast.warning("Minimal 2 file PDF perlu digabungkan");
      return;
    }
    setIsProcessing(true);
    const result = await mergePDFs(files, state.outputName);
    if (result.success && result.blob) {
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.fileName || `${state.outputName}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("PDF berhasil diunduh");
    } else if (result.error) {
      toast.error(result.error);
    }
    setIsProcessing(false);
  };

  const reorderFile = (fromIndex: number, toIndex: number) => {
    if (
      isProcessing ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      fromIndex >= files.length ||
      toIndex < 0 ||
      toIndex >= files.length
    ) {
      return;
    }

    const nextFiles = [...files];
    const [movedFile] = nextFiles.splice(fromIndex, 1);
    nextFiles.splice(toIndex, 0, movedFile);
    setFileOrder(nextFiles);
  };

  const moveFile = (index: number, direction: -1 | 1) => {
    reorderFile(index, index + direction);
  };

  const removeFile = (file: File) => {
    const sourceIndex = sourceFiles.indexOf(file);
    if (sourceIndex === -1) return;
    actions.removeFile(sourceIndex);
    setFileOrder((current) => current.filter((item) => item !== file));
  };

  const clearAllFiles = () => {
    actions.clearAllFiles();
    setFileOrder([]);
    actions.setOutputName("gabungan");
  };

  return {
    state: {
      ...state,
      files,
      isProcessing,
    },
    actions: {
      ...actions,
      addFiles: actions.addFiles,
      handleEventDrop: actions.handleEventDrop,
      handleFileInputChange: actions.handleFileInputChange,
      reorderFile,
      moveFile,
      removeFile,
      clearAllFiles,
      mergeFiles,
    },
  };
};
