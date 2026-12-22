import { useState } from "react";
import JSZip from "jszip";
import { toast } from "sonner";
import { MAX_FILES } from "@/constants/uploader";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { DownloadBlob } from "@/shared/utils/download-file";
import { PdfTargetSizePanel } from "./components/PdfTargetSizePanel";
import { SelectedPdfList } from "./components/SelectedPdfList";
import { usePdfCompress } from "./hooks/usePdfCompress";
import { compressPdfToTargetKb, type PdfColorMode } from "./utils/compress-pdf-to-target";

export default function PdfCompressPage() {
  const { state, actions } = usePdfCompress();
  const { files, isCompressing, resultsByKey } = state;

  const [targetKb, setTargetKb] = useState(200);
  const [bytesPerKb, setBytesPerKb] = useState<1024 | 1000>(1024);
  const [colorMode, setColorMode] = useState<PdfColorMode>("color");
  const [isTargeting, setIsTargeting] = useState(false);

  const hasFiles = files.length > 0;

  const handleCompressToTarget = async () => {
    if (!hasFiles) return;
    setIsTargeting(true);
    try {
      if (files.length === 1) {
        const file = files[0];
        const blob = await compressPdfToTargetKb(file, targetKb, colorMode, bytesPerKb);
        const baseName = file.name.replace(/\.pdf$/i, "");
        DownloadBlob(blob, `${baseName}-${targetKb}kb.pdf`);
      } else {
        const zip = new JSZip();
        const usedNames = new Set<string>();

        for (const file of files) {
          const blob = await compressPdfToTargetKb(file, targetKb, colorMode, bytesPerKb);
          const baseName = file.name.replace(/\.pdf$/i, "");
          let fileName = `${baseName}-${targetKb}kb.pdf`;
          let counter = 1;
          while (usedNames.has(fileName)) {
            fileName = `${baseName}-${targetKb}kb (${counter}).pdf`;
            counter += 1;
          }
          usedNames.add(fileName);
          zip.file(fileName, blob);
        }

        const zipBlob = await zip.generateAsync({ type: "blob" });
        DownloadBlob(zipBlob, `compressed-pdfs-${targetKb}kb.zip`);
      }

      toast.success(`${files.length} PDF berhasil dikompres ke target ≤ ${targetKb} KB!`);
    } catch {
      toast.error("Gagal mengompres PDF ke target ukuran.");
    } finally {
      setIsTargeting(false);
    }
  };

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
            description={`Format PDF • Maks. 5 MB/file • Maks. ${MAX_FILES} berkas`}
            accept="application/pdf,.pdf"
            multiple
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {hasFiles && (
          <div className="space-y-5 pt-6">
            <SelectedPdfList
              files={files}
              maxFiles={MAX_FILES}
              resultsByKey={resultsByKey}
              isDisabled={isCompressing}
              onRemoveFile={actions.removeFile}
              onClearAll={actions.clearAllFiles}
              onDownloadSingle={actions.downloadSingleResult}
            />

            <PdfTargetSizePanel
              targetKb={targetKb}
              bytesPerKb={bytesPerKb}
              colorMode={colorMode}
              isProcessing={isCompressing || isTargeting}
              fileCount={files.length}
              onTargetKbChange={setTargetKb}
              onBytesPerKbChange={setBytesPerKb}
              onColorModeChange={setColorMode}
              onCompressTarget={handleCompressToTarget}
            />
          </div>
        )}
        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-compress" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
