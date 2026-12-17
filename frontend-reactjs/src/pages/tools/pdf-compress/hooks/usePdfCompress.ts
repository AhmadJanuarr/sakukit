import { MAX_FILES } from "@/constants/uploader";
import { usePDFUploader } from "@/shared/hooks/usePDFUploader";
import { useState } from "react";
import { toast } from "sonner";
import {
  COMPRESSION_OPTIONS,
  type CompressionLevel,
  type CompressionOption,
  type CompressPDFItemResult,
  compressSinglePDF,
  getFileKey,
} from "../utils/pdf-compressor";
import { createZipBlob } from "../utils/zip-archive";

export { COMPRESSION_OPTIONS, getFileKey, type CompressionLevel, type CompressionOption, type CompressPDFItemResult };

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const usePdfCompress = () => {
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>("recommended");
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [resultsByKey, setResultsByKey] = useState<Record<string, CompressPDFItemResult>>({});

  const { state, actions } = usePDFUploader({
    maxFiles: MAX_FILES,
    disabled: isCompressing,
  });

  const selectCompressionLevel = (level: CompressionLevel) => {
    if (isCompressing || level === compressionLevel) return;
    setCompressionLevel(level);
    setResultsByKey({});
  };

  const removeFileAt = (index: number) => {
    if (isCompressing) return;
    const targetFile = state.files[index];
    if (targetFile) {
      const targetKey = getFileKey(targetFile);
      setResultsByKey((prev) => {
        const next = { ...prev };
        delete next[targetKey];
        return next;
      });
    }
    actions.removeFile(index);
  };

  const clearAll = () => {
    if (isCompressing) return;
    setResultsByKey({});
    actions.clearAllFiles();
  };

  const compressPDFs = async () => {
    if (isCompressing) return;
    if (state.files.length === 0) {
      toast.error("Pilih minimal 1 file PDF terlebih dahulu");
      return;
    }

    setIsCompressing(true);

    try {
      const nextResults: Record<string, CompressPDFItemResult> = {};
      let successCount = 0;

      for (const file of state.files) {
        try {
          const itemResult = await compressSinglePDF(file, compressionLevel);
          nextResults[itemResult.fileKey] = itemResult;
          if (itemResult.status === "success") successCount += 1;
        } catch (error) {
          console.error(`Error compressing ${file.name}:`, error);
          const key = getFileKey(file);
          nextResults[key] = {
            fileKey: key,
            originalName: file.name,
            originalSize: file.size,
            status: "error",
            error: "Gagal mengompres file PDF ini.",
          };
        }
      }

      setResultsByKey(nextResults);

      if (successCount === state.files.length) {
        toast.success(`${successCount} PDF berhasil dikompres!`);
      } else if (successCount > 0) {
        toast.warning(`${successCount} dari ${state.files.length} PDF berhasil dikompres.`);
      } else {
        toast.error("Gagal mengompres file PDF. Pastikan berkas valid dan tidak terkunci.");
      }
    } finally {
      setIsCompressing(false);
    }
  };

  const downloadSingleResult = (fileKey: string) => {
    const item = resultsByKey[fileKey];
    if (!item || item.status !== "success" || !item.blob || !item.fileName) return;
    triggerBlobDownload(item.blob, item.fileName);
  };

  const downloadAllResults = async () => {
    if (isDownloadingZip) return;

    const successfulItems = state.files
      .map((file) => resultsByKey[getFileKey(file)])
      .filter((item): item is CompressPDFItemResult & { blob: Blob; fileName: string } =>
        Boolean(item && item.status === "success" && item.blob && item.fileName),
      );

    if (successfulItems.length === 0) return;

    if (successfulItems.length === 1) {
      triggerBlobDownload(successfulItems[0].blob, successfulItems[0].fileName);
      return;
    }

    setIsDownloadingZip(true);
    try {
      const zipBlob = await createZipBlob(
        successfulItems.map((item) => ({
          fileName: item.fileName,
          blob: item.blob,
        })),
      );
      triggerBlobDownload(zipBlob, "compressed-pdfs.zip");
    } catch (error) {
      console.error("Error creating ZIP:", error);
      toast.error("Gagal membuat arsip ZIP.");
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const successfulCount = state.files.filter((file) => resultsByKey[getFileKey(file)]?.status === "success").length;

  return {
    state: {
      files: state.files,
      compressionLevel,
      isCompressing,
      isDownloadingZip,
      resultsByKey,
      successfulCount,
    },
    actions: {
      handleEventDrop: actions.handleEventDrop,
      handleFileInputChange: actions.handleFileInputChange,
      removeFile: removeFileAt,
      clearAllFiles: clearAll,
      selectCompressionLevel,
      compressPDFs,
      downloadSingleResult,
      downloadAllResults,
    },
  };
};
