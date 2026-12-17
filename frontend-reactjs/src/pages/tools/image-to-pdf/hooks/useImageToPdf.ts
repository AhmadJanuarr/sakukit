import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ConvertToPdfResult, ImageItem, PageSizeOption } from "../types";
import { convertImagesToPdf } from "../utils/image-to-pdf";

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILES = 30;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const useImageToPdf = () => {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [outputName, setOutputName] = useState("gambar-ke-pdf");
  const [isProcessing, setIsProcessing] = useState(false);

  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const addFiles = useCallback((incoming: File[]) => {
    if (isProcessing) return;

    const validItems: ImageItem[] = [];
    let currentCount = itemsRef.current.length;

    for (const file of incoming) {
      if (currentCount >= MAX_FILES) {
        toast.warning(`Maksimal ${MAX_FILES} gambar sekaligus.`);
        break;
      }
      if (!ACCEPTED_TYPES.has(file.type.toLowerCase())) {
        toast.error(`${file.name}: Format harus JPG, PNG, atau WebP.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: Ukuran file melebihi 10 MB.`);
        continue;
      }

      validItems.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
      currentCount += 1;
    }

    if (validItems.length > 0) {
      setItems((prev) => [...prev, ...validItems]);
    }
  }, [isProcessing]);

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

  const removeItem = useCallback((id: string) => {
    if (isProcessing) return;
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, [isProcessing]);

  const moveItem = useCallback((index: number, direction: -1 | 1) => {
    if (isProcessing) return;
    setItems((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }, [isProcessing]);

  const clearAll = useCallback(() => {
    if (isProcessing) return;
    setItems((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }, [isProcessing]);

  const convert = async (): Promise<ConvertToPdfResult> => {
    setIsProcessing(true);
    try {
      return await convertImagesToPdf(items, pageSize, outputName);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    state: { items, pageSize, outputName, isProcessing },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      removeItem,
      moveItem,
      clearAll,
      setPageSize,
      setOutputName,
      convert,
    },
  };
};
