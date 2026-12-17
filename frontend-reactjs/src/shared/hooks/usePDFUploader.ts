import { MAX_FILES } from "@/constants/uploader";
import { type ChangeEvent, type DragEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { PDFValidationOptionsProps, validatePDFFiles } from "../utils/pdf-file-validation";
import { useSoundEffect } from "./useSoundEffect";

interface PDFUploaderOptionsProps extends PDFValidationOptionsProps {
  disabled?: boolean;
  initialOutputName?: string;
}

export const usePDFUploader = ({
  disabled = false,
  maxFiles = MAX_FILES,
  maxFileSize,
  initialOutputName = "gabungan",
}: PDFUploaderOptionsProps = {}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [outputName, setOutputName] = useState<string>(initialOutputName);
  const filesRef = useRef<File[]>([]);
  const successSound = useSoundEffect("/sounds/succeed.mp3");
  const errorSound = useSoundEffect("/sounds/error.mp3");

  const updateFiles = (nextFiles: File[]) => {
    filesRef.current = nextFiles;
    setFiles(nextFiles);
  };

  const addFiles = (incomingFiles: File[]) => {
    if (disabled) return;

    const { acceptedFiles, rejectedFiles } = validatePDFFiles(incomingFiles, filesRef.current, {
      maxFiles,
      maxFileSize,
    });

    rejectedFiles.forEach(({ file, reason }) => {
      if (reason === "unsupported-format") {
        toast.error(`${file.name}: Hanya berkas PDF yang didukung`);
      } else if (reason === "file-too-large") {
        toast.error(`${file.name}: Ukuran file melebihi batas`);
      } else if (reason === "duplicate") {
        toast.warning(`${file.name}: File sudah ditambahkan`);
      } else {
        toast.warning(`Maksimal ${maxFiles} berkas PDF`);
      }
    });

    if (rejectedFiles.length > 0) errorSound.play();
    if (acceptedFiles.length === 0) return;

    updateFiles([...filesRef.current, ...acceptedFiles]);

    toast.success(`${acceptedFiles.length} PDF berhasil ditambahkan`);
    successSound.play();
  };

  const removeFile = (index: number) => {
    if (disabled || !filesRef.current[index]) return;

    updateFiles(filesRef.current.filter((_, fileIndex) => fileIndex !== index));
    toast.success("PDF berhasil dihapus");
    successSound.play();
  };

  const clearAllFiles = () => {
    if (disabled || filesRef.current.length === 0) return;
    updateFiles([]);
    toast.success("Semua PDF berhasil dihapus");
    successSound.play();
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

  return {
    state: {
      files,
      outputName,
    },
    actions: {
      addFiles,
      removeFile,
      clearAllFiles,
      handleEventDrop,
      handleFileInputChange,
      setOutputName,
    },
  };
};
