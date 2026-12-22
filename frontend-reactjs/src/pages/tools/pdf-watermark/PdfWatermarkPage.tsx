import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { DownloadBlob } from "@/shared/utils/download-file";
import { WatermarkActionBar } from "./components/WatermarkActionBar";
import { WatermarkCard } from "./components/WatermarkCard";
import { WatermarkControls } from "./components/WatermarkControls";
import { WatermarkPreview } from "./components/WatermarkPreview";
import { usePdfWatermark } from "./hooks/usePdfWatermark";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function PdfWatermarkPage() {
  const { state, actions } = usePdfWatermark();
  const { file, config, outputName, isProcessing } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });

  const handleApply = async () => {
    const result = await actions.applyWatermark();
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    DownloadBlob(result.blob, result.fileName);
    toast.success(`Watermark berhasil diterapkan ke ${result.pageCount} halaman!`);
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
          <WatermarkCard
            fileName={file.name}
            fileSize={file.size}
            isProcessing={isProcessing}
            onClearFile={actions.clearFile}
            footer={
              <WatermarkActionBar
                outputName={outputName}
                isProcessing={isProcessing}
                canApply={config.type === "text" ? Boolean(config.text.trim()) : Boolean(config.imageFile)}
                onOutputNameChange={actions.setOutputName}
                onApply={handleApply}
              />
            }
          >
            <WatermarkControls
              config={config}
              isProcessing={isProcessing}
              onChange={actions.updateConfig}
              onSelectImage={actions.setWatermarkImage}
            />
            <WatermarkPreview file={file} config={config} />
          </WatermarkCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-watermark" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
