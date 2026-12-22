import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { DocumentConverterActionBar } from "./DocumentConverterActionBar";
import { DocumentConverterFileList } from "./DocumentConverterFileList";
import {
  type DocumentConverterConfig,
  MAX_DOCUMENT_FILES,
  useDocumentConverter,
} from "./useDocumentConverter";

interface DocumentConverterPageProps {
  currentPath: string;
  headingText: string;
  description: string;
  accept: string;
  config: DocumentConverterConfig;
}

export function DocumentConverterPage({
  currentPath,
  headingText,
  description,
  accept,
  config,
}: DocumentConverterPageProps) {
  const { state, actions } = useDocumentConverter(config);
  const { files, isConverting, resultsByKey } = state;

  const hasFiles = files.length > 0;
  const successCount = Object.values(resultsByKey).filter((r) => r.status === "success").length;

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText={headingText}
            description={description}
            accept={accept}
            multiple
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {hasFiles && (
          <div className="space-y-5 pt-6">
            <DocumentConverterFileList
              files={files}
              maxFiles={MAX_DOCUMENT_FILES}
              resultsByKey={resultsByKey}
              isDisabled={isConverting}
              onRemoveFile={actions.removeFile}
              onClearAll={actions.clearAllFiles}
              onDownloadSingle={actions.downloadSingleResult}
            />
            <DocumentConverterActionBar
              isConverting={isConverting}
              hasSuccess={!isConverting && successCount > 0}
              successCount={successCount}
              targetLabel={config.targetLabel}
              outputExtension={config.outputExtension}
              onConvert={actions.convertFiles}
              onDownloadAll={actions.downloadAllResults}
              onReset={actions.clearAllFiles}
            />
          </div>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath={currentPath} isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
