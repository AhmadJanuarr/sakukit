import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { toast } from "sonner";

export interface MergePDFResult {
  success: boolean;
  blob?: Blob;
  error?: string;
  fileName?: string;
}
export const useMergePDFs = () => {
  const [isMerging, setIsMerging] = useState(false);
  const mergePDFs = async (files: File[], outputName: string = "gabungan") => {
    setIsMerging(true);
    try {
      if (files.length < 2) {
        return { success: false, error: "Minimal 2 file PDF harus digabungkan" };
      }
      for (const file of files) {
        if (!file.type || !file.type.includes("pdf")) {
          return { success: false, error: `${file.name}: Bukan berkas PDF yang valid` };
        }
      }
      const mergedPdf = await PDFDocument.create();
      for (const file of files) {
        const pdfBytes = await file.arrayBuffer();
        let pdfDoc: any;
        try {
          pdfDoc = await PDFDocument.load(pdfBytes);
        } catch (loadError) {
          return {
            success: false,
            error: `${file.name}: Gagal memuat file PDF - file mungkin rusak atau tidak valid`,
          };
        }

        if (!pdfDoc || !pdfDoc.getPages) {
          return {
            success: false,
            error: `${file.name}: File PDF tidak valid atau rusak`,
          };
        }

        const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        pages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }
      const mergedPdfBytes = await mergedPdf.save();
      const pdfBuffer = new ArrayBuffer(mergedPdfBytes.byteLength);
      new Uint8Array(pdfBuffer).set(mergedPdfBytes);
      const blob = new Blob([pdfBuffer], {
        type: "application/pdf",
      });
      const fileName = `${outputName}.pdf`;
      toast.success("PDF berhasil digabungkan!");

      return {
        success: true,
        blob,
        fileName,
      };
    } catch (error) {
      console.error("Error merging PDFs :", error);
      return {
        success: false,
        error: "Gagal menggabungkan PDF. Pastikan file valid dan bukan rusak.",
      };
    } finally {
      setIsMerging(false);
    }
  };
  return { isMerging, mergePDFs };
};
