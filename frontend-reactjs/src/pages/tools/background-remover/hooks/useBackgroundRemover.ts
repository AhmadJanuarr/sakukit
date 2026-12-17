import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { removeBackground } from "@imgly/background-removal";
import { toast } from "sonner";
import { DownloadBlob } from "@/shared/utils/download-file";

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function sanitizeBaseName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/\.[^.]+$/, "")
    .replace(/[\\/:*?"<>|]/g, "-");
  return cleaned || "gambar";
}

export const useBackgroundRemover = () => {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [resultUrl, setResultUrl] = useState<string>("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "ready" | "error">("idle");
  const [progress, setProgress] = useState<number>(0);
  const [stageText, setStageText] = useState<string>("");

  const urlsRef = useRef({ originalUrl: "", resultUrl: "" });
  urlsRef.current = { originalUrl, resultUrl };

  useEffect(() => {
    return () => {
      if (urlsRef.current.originalUrl) URL.revokeObjectURL(urlsRef.current.originalUrl);
      if (urlsRef.current.resultUrl) URL.revokeObjectURL(urlsRef.current.resultUrl);
    };
  }, []);

  const processFile = useCallback(async (nextFile: File) => {
    if (urlsRef.current.originalUrl) URL.revokeObjectURL(urlsRef.current.originalUrl);
    if (urlsRef.current.resultUrl) URL.revokeObjectURL(urlsRef.current.resultUrl);

    const nextOriginalUrl = URL.createObjectURL(nextFile);
    setFile(nextFile);
    setOriginalUrl(nextOriginalUrl);
    setResultUrl("");
    setResultBlob(null);
    setProgress(0);
    setStageText("Menyiapkan model AI…");
    setStatus("processing");

    try {
      const outputBlob = await removeBackground(nextFile, {
        model: "isnet_quint8",
        progress: (key, current, total) => {
          if (total > 0) {
            const pct = Math.min(100, Math.round((current / total) * 100));
            setProgress(pct);
            if (key.includes("fetch")) {
              setStageText(`Mengunduh model… ${pct}%`);
            } else {
              setStageText(`Menghapus background… ${pct}%`);
            }
          }
        },
      });
      const nextResultUrl = URL.createObjectURL(outputBlob);
      setResultBlob(outputBlob);
      setResultUrl(nextResultUrl);
      setStatus("ready");
      toast.success("Background berhasil dihapus!");
    } catch {
      setStatus("error");
      toast.error("Gagal menghapus background gambar.");
    }
  }, []);

  const addFiles = (incoming: File[]) => {
    if (status === "processing") return;
    const [nextFile] = incoming;
    if (!nextFile) return;

    if (!ACCEPTED_TYPES.has(nextFile.type.toLowerCase())) {
      toast.error(`${nextFile.name}: Format harus JPG, PNG, atau WebP.`);
      return;
    }
    if (nextFile.size > MAX_FILE_SIZE) {
      toast.error(`${nextFile.name}: Ukuran file melebihi 10 MB.`);
      return;
    }

    processFile(nextFile);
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
    if (status === "processing") return;
    if (urlsRef.current.originalUrl) URL.revokeObjectURL(urlsRef.current.originalUrl);
    if (urlsRef.current.resultUrl) URL.revokeObjectURL(urlsRef.current.resultUrl);
    setFile(null);
    setOriginalUrl("");
    setResultUrl("");
    setResultBlob(null);
    setStatus("idle");
  }, [status]);

  const downloadResult = useCallback(() => {
    if (!resultBlob || !file) return;
    DownloadBlob(resultBlob, `${sanitizeBaseName(file.name)}-no-bg.png`);
  }, [resultBlob, file]);

  return {
    state: { file, originalUrl, resultUrl, resultBlob, status, progress, stageText },
    actions: { handleEventDrop, handleFileInputChange, clearFile, downloadResult },
  };
};
