import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { BackgroundActionBar } from "./components/BackgroundActionBar";
import { BackgroundComparison } from "./components/BackgroundComparison";
import { BackgroundRemoverCard } from "./components/BackgroundRemoverCard";
import { useBackgroundRemover } from "./hooks/useBackgroundRemover";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function BackgroundRemoverPage() {
  const { state, actions } = useBackgroundRemover();
  const { file, originalUrl, resultUrl, resultBlob, status, progress, stageText } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas gambar ke sini atau klik untuk memilih"
            description="Format JPG, PNG, WebP • Maks. 10 MB • 100% di browser"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {file && (
          <BackgroundRemoverCard
            fileName={file.name}
            fileSize={file.size}
            isProcessing={status === "processing"}
            onClearFile={actions.clearFile}
            footer={
              <BackgroundActionBar
                status={status}
                resultSize={resultBlob ? resultBlob.size : null}
                onDownload={actions.downloadResult}
              />
            }
          >
            <BackgroundComparison
              originalUrl={originalUrl}
              resultUrl={resultUrl}
              status={status}
              progress={progress}
              stageText={stageText}
            />
          </BackgroundRemoverCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/background-remover" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
