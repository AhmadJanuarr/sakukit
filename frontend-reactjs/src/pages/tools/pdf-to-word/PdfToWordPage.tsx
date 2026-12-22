import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { PdfToWordActionBar } from "./components/PdfToWordActionBar";
import { SelectedPdfToWordList } from "./components/PdfToWordFileCard";
import { MAX_PDF_TO_WORD_FILES, usePdfToWord } from "./hooks/usePdfToWord";

export default function PdfToWordPage() {
  const { state, actions } = usePdfToWord();
  const { files, isConverting, resultsByKey } = state;

  const hasFiles = files.length > 0;
  const successCount = Object.values(resultsByKey).filter((r) => r.status === "success").length;

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
            description={`Format PDF • Maks. ${MAX_PDF_TO_WORD_FILES} berkas per konversi`}
            accept="application/pdf,.pdf"
            multiple
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {hasFiles && (
          <div className="space-y-5 pt-6">
            <SelectedPdfToWordList
              files={files}
              maxFiles={MAX_PDF_TO_WORD_FILES}
              resultsByKey={resultsByKey}
              isDisabled={isConverting}
              onRemoveFile={actions.removeFile}
              onClearAll={actions.clearAllFiles}
              onDownloadSingle={actions.downloadSingleResult}
            />
            <PdfToWordActionBar
              isConverting={isConverting}
              hasSuccess={!isConverting && successCount > 0}
              successCount={successCount}
              onConvert={actions.convertToWord}
              onDownloadAll={actions.downloadAllResults}
              onReset={actions.clearAllFiles}
            />
          </div>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-to-word" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
