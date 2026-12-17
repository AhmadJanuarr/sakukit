import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DownloadBlob } from "@/shared/utils/download-file";
import { validatePDFFiles } from "@/shared/utils/pdf-file-validation";
import type { ImageOutputFormat, RenderedPageImage } from "../types";
import { createImagesZip, renderPdfToImages, sanitizeBaseName } from "../utils/pdf-to-image";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function notifyRejection(fileName: string, reason: string) {
  if (reason === "unsupported-format") toast.error(`${fileName}: Hanya berkas PDF yang didukung`);
  else if (reason === "file-too-large") toast.error(`${fileName}: Ukuran file melebihi 10 MB`);
  else toast.warning("Hanya satu berkas PDF yang bisa diproses sekaligus");
}

export const usePdfToImage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>("png");
  const [pages, setPages] = useState<RenderedPageImage[]>([]);
  const [status, setStatus] = useState<"idle" | "rendering" | "ready" | "error">("idle");
  const [isZipping, setIsZipping] = useState(false);

  const pagesRef = useRef(pages);
  pagesRef.current = pages;

  const revokeAll = (list: RenderedPageImage[]) => {
    list.forEach((p) => URL.revokeObjectURL(p.previewUrl));
  };

  useEffect(() => {
    return () => revokeAll(pagesRef.current);
  }, []);

  useEffect(() => {
    if (!file) {
      revokeAll(pagesRef.current);
      setPages([]);
      setStatus("idle");
      return;
    }

    let cancelled = false;
    setStatus("rendering");

    renderPdfToImages(file, format)
      .then((rendered) => {
        if (cancelled) {
          revokeAll(rendered);
          return;
        }
        revokeAll(pagesRef.current);
        setPages(rendered);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
          toast.error("Gagal merender halaman PDF.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file, format]);

  const addFiles = (incoming: File[]) => {
    if (status === "rendering" || isZipping) return;

    const { acceptedFiles, rejectedFiles } = validatePDFFiles(incoming, [], {
      maxFiles: 1,
      maxFileSize: MAX_FILE_SIZE,
    });
    rejectedFiles.forEach(({ file: rejected, reason }) => notifyRejection(rejected.name, reason));

    const [nextFile] = acceptedFiles;
    if (nextFile) setFile(nextFile);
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
    if (status === "rendering" || isZipping) return;
    setFile(null);
  }, [status, isZipping]);

  const downloadSingle = useCallback(
    (page: RenderedPageImage) => {
      if (!file) return;
      const base = sanitizeBaseName(file.name);
      const ext = format === "jpeg" ? "jpg" : "png";
      DownloadBlob(page.blob, `${base}-halaman-${page.pageNumber}.${ext}`);
    },
    [file, format],
  );

  const downloadAllZip = useCallback(async () => {
    if (!file || pages.length === 0) return;
    setIsZipping(true);
    try {
      const base = sanitizeBaseName(file.name);
      const zipBlob = await createImagesZip(pages, base, format);
      DownloadBlob(zipBlob, `${base}-gambar.zip`);
      toast.success(`${pages.length} gambar berhasil diunduh (ZIP)!`);
    } catch {
      toast.error("Gagal membuat file ZIP.");
    } finally {
      setIsZipping(false);
    }
  }, [file, pages, format]);

  return {
    state: { file, format, pages, status, isZipping },
    actions: {
      handleEventDrop,
      handleFileInputChange,
      clearFile,
      setFormat,
      downloadSingle,
      downloadAllZip,
    },
  };
};
