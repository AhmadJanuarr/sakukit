import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { DownloadBlob } from "@/shared/utils/download-file";
import { PageNumberActionBar } from "./components/PageNumberActionBar";
import { PageNumberCard } from "./components/PageNumberCard";
import { PageNumberControls } from "./components/PageNumberControls";
import { PageNumberPreview } from "./components/PageNumberPreview";
import { usePdfPageNumber } from "./hooks/usePdfPageNumber";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function PdfPageNumberPage() {
  const { state, actions } = usePdfPageNumber();
  const { file, config, outputName, isProcessing } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });

  const handleApply = async () => {
    const result = await actions.applyPageNumbers();
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    DownloadBlob(result.blob, result.fileName);
    toast.success(`Nomor halaman berhasil ditambahkan ke ${result.pageCount} halaman!`);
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
          <PageNumberCard
            fileName={file.name}
            fileSize={file.size}
            isProcessing={isProcessing}
            onClearFile={actions.clearFile}
            footer={
              <PageNumberActionBar
                outputName={outputName}
                isProcessing={isProcessing}
                onOutputNameChange={actions.setOutputName}
                onApply={handleApply}
              />
            }
          >
            <PageNumberPreview file={file} config={config} />
            <PageNumberControls config={config} isProcessing={isProcessing} onChange={actions.updateConfig} />
          </PageNumberCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-page-number" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
