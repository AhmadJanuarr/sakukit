import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { useMergePDF } from "./hooks/useMergePDF";
import { ImageQueue } from "./components/ImageQueue";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function MergePDFPage() {
  const { state, actions } = useMergePDF();
  const hasFiles = state.files.length > 0 || state.isProcessing;
  useUnsavedChangesWarning({ hasUnsavedFiles: hasFiles });

  const handleMergeClick = async () => {
    await actions.mergeFiles();
  };

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
            description="Format PDF • Maks. 5 MB/file • Maks. 5 berkas"
            accept="application/pdf,.pdf"
            multiple
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>
        <div className="flex flex-1 flex-col justify-between pt-6">
          <ImageQueue
            files={state.files}
            onReorderFile={actions.reorderFile}
            outputName={state.outputName}
            onOutputNameChange={actions.setOutputName}
            onMoveFile={actions.moveFile}
            onRemoveFile={actions.removeFile}
            onClearFiles={actions.clearAllFiles}
            onMergeClick={handleMergeClick}
            filesLength={state.files.length || undefined}
          />
        </div>
        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-merge" isVisible={true} />
        </div>
      </section>
    </ToolPageLayout>
  );
}
