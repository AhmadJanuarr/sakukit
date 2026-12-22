import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";
import { DownloadBlob } from "@/shared/utils/download-file";
import { PdfSignPreview } from "./components/PdfSignPreview";
import { SignatureBuilder } from "./components/SignatureBuilder";
import { SignPdfActionBar } from "./components/SignPdfActionBar";
import { SignPdfCard } from "./components/SignPdfCard";
import { usePdfSign } from "./hooks/usePdfSign";

export default function PdfSignPage() {
  const { state, actions } = usePdfSign();
  const {
    file,
    mode,
    typedName,
    fontId,
    color,
    uploadedDataUrl,
    activeSignatureUrl,
    placement,
    outputName,
    isProcessing,
  } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });

  const handleSign = async () => {
    const result = await actions.signPdf();
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    DownloadBlob(result.blob, result.fileName);
    toast.success("PDF berhasil ditandatangani!");
  };

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
            description="Format PDF • Maks. 10 MB • 1 berkas"
            accept="application/pdf,.pdf"
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {file && (
          <SignPdfCard
            fileName={file.name}
            fileSize={file.size}
            isProcessing={isProcessing}
            onClearFile={actions.clearFile}
            footer={
              <SignPdfActionBar
                outputName={outputName}
                isProcessing={isProcessing}
                canSign={Boolean(activeSignatureUrl)}
                onOutputNameChange={actions.setOutputName}
                onSign={handleSign}
              />
            }
          >
            <SignatureBuilder
              mode={mode}
              typedName={typedName}
              fontId={fontId}
              color={color}
              uploadedDataUrl={uploadedDataUrl}
              isProcessing={isProcessing}
              onModeChange={actions.setMode}
              onTypedNameChange={actions.setTypedName}
              onFontChange={actions.setFontId}
              onColorChange={actions.setColor}
              onDrawnChange={actions.setDrawnDataUrl}
              onUploadedChange={actions.setUploadedDataUrl}
            />
            <PdfSignPreview
              file={file}
              signatureUrl={activeSignatureUrl}
              placement={placement}
              onPlacementChange={actions.updatePlacement}
            />
          </SignPdfCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-sign" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
