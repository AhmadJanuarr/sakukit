import { type ChangeEvent, type DragEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { validatePDFFiles } from "@/shared/utils/pdf-file-validation";
import type { SignatureInputMode, SignaturePlacement, SignPdfResult } from "../types";
import { applySignatureToPdf, renderTextSignatureDataUrl, sanitizeFileName } from "../utils/pdf-sign";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const SIGNATURE_FONTS = [
  { id: "cursive-1", label: "Klasik", css: "'Brush Script MT', 'Segoe Script', cursive" },
  { id: "cursive-2", label: "Elegan", css: "'Lucida Handwriting', 'Apple Chancery', cursive" },
  { id: "cursive-3", label: "Santai", css: "'Comic Sans MS', 'Chalkboard SE', cursive" },
  { id: "serif-italic", label: "Formal", css: "Georgia, 'Times New Roman', serif" },
];

export const SIGNATURE_COLORS = [
  { label: "Hitam", value: "#111827" },
  { label: "Merah", value: "#DC2626" },
  { label: "Biru", value: "#2563EB" },
  { label: "Hijau", value: "#16A34A" },
];

function notifyRejection(fileName: string, reason: string) {
  if (reason === "unsupported-format") toast.error(`${fileName}: Hanya berkas PDF yang didukung`);
  else if (reason === "file-too-large") toast.error(`${fileName}: Ukuran file melebihi 10 MB`);
  else toast.warning("Hanya satu berkas PDF yang bisa diproses sekaligus");
}

export const usePdfSign = () => {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<SignatureInputMode>("type");
  const [typedName, setTypedName] = useState("Ahmad");
  const [fontId, setFontId] = useState(SIGNATURE_FONTS[0].id);
  const [color, setColor] = useState(SIGNATURE_COLORS[0].value);
  const [drawnDataUrl, setDrawnDataUrl] = useState("");
  const [uploadedDataUrl, setUploadedDataUrl] = useState("");
  const [placement, setPlacement] = useState<SignaturePlacement>({
    pageNumber: 1,
    xRatio: 0.75,
    yRatio: 0.82,
    widthRatio: 0.25,
  });
  const [outputName, setOutputName] = useState("dokumen-ttd");
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedFontCss = SIGNATURE_FONTS.find((f) => f.id === fontId)?.css ?? SIGNATURE_FONTS[0].css;
  const [typedDataUrl, setTypedDataUrl] = useState(() =>
    renderTextSignatureDataUrl("Ahmad", SIGNATURE_FONTS[0].css, SIGNATURE_COLORS[0].value),
  );

  useEffect(() => {
    setTypedDataUrl(renderTextSignatureDataUrl(typedName, selectedFontCss, color));
  }, [typedName, selectedFontCss, color]);

  const activeSignatureUrl =
    mode === "type" ? typedDataUrl : mode === "draw" ? drawnDataUrl : uploadedDataUrl;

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
    setPlacement((prev) => ({ ...prev, pageNumber: 1 }));
    setOutputName(`${sanitizeFileName(nextFile.name.replace(/\.pdf$/i, ""), "dokumen")}-ttd`);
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

  const updatePlacement = useCallback((patch: Partial<SignaturePlacement>) => {
    setPlacement((prev) => ({ ...prev, ...patch }));
  }, []);

  const signPdf = async (): Promise<SignPdfResult> => {
    if (!file) return { success: false, error: "Pilih berkas PDF terlebih dahulu." };
    setIsProcessing(true);
    try {
      return await applySignatureToPdf(file, activeSignatureUrl, placement, outputName);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    state: {
      file,
      mode,
      typedName,
      fontId,
      color,
      drawnDataUrl,
      uploadedDataUrl,
      activeSignatureUrl,
      placement,
      outputName,
      isProcessing,
    },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      clearFile,
      setMode,
      setTypedName,
      setFontId,
      setColor,
      setDrawnDataUrl,
      setUploadedDataUrl,
      updatePlacement,
      setOutputName,
      signPdf,
    },
  };
};
