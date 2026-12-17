import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { validatePDFFiles } from "@/shared/utils/pdf-file-validation";
import type { WatermarkConfig, WatermarkPdfResult } from "../types";
import { applyPdfWatermark, sanitizeFileName } from "../utils/pdf-watermark";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

const DEFAULT_CONFIG: WatermarkConfig = {
  type: "text",
  text: "RAHASIA",
  fontSize: 48,
  color: "#6b7280",
  imageFile: null,
  imagePreviewUrl: null,
  imageScale: 30,
  opacity: 0.3,
  rotation: 45,
  position: "center",
};

function notifyRejection(fileName: string, reason: string) {
  if (reason === "unsupported-format") toast.error(`${fileName}: Hanya berkas PDF yang didukung`);
  else if (reason === "file-too-large") toast.error(`${fileName}: Ukuran file melebihi 10 MB`);
  else toast.warning("Hanya satu berkas PDF yang bisa diproses sekaligus");
}

export const usePdfWatermark = () => {
  const [file, setFile] = useState<File | null>(null);
  const [config, setConfig] = useState<WatermarkConfig>(DEFAULT_CONFIG);
  const [outputName, setOutputName] = useState("dokumen-watermark");
  const [isProcessing, setIsProcessing] = useState(false);

  const imagePreviewRef = useRef<string | null>(null);
  imagePreviewRef.current = config.imagePreviewUrl;

  useEffect(() => {
    return () => {
      if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    };
  }, []);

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
    setOutputName(`${sanitizeFileName(nextFile.name.replace(/\.pdf$/i, ""), "dokumen")}-watermark`);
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

  const updateConfig = useCallback((patch: Partial<WatermarkConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const setWatermarkImage = useCallback(
    (nextImage: File | null) => {
      if (isProcessing) return;

      if (nextImage) {
        if (!ACCEPTED_IMAGE_TYPES.has(nextImage.type.toLowerCase())) {
          toast.error("Format gambar watermark harus JPG, PNG, atau WebP.");
          return;
        }
        if (nextImage.size > MAX_IMAGE_SIZE) {
          toast.error("Ukuran gambar watermark maksimal 5 MB.");
          return;
        }
      }

      setConfig((prev) => {
        if (prev.imagePreviewUrl) URL.revokeObjectURL(prev.imagePreviewUrl);
        return {
          ...prev,
          imageFile: nextImage,
          imagePreviewUrl: nextImage ? URL.createObjectURL(nextImage) : null,
        };
      });
    },
    [isProcessing],
  );

  const applyWatermark = async (): Promise<WatermarkPdfResult> => {
    if (!file) return { success: false, error: "Pilih berkas PDF terlebih dahulu." };
    setIsProcessing(true);
    try {
      return await applyPdfWatermark(file, config, outputName);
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
      setWatermarkImage,
      setOutputName,
      applyWatermark,
    },
  };
};
