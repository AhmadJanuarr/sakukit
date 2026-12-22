import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { PdfPageImageItem } from "./components/PdfPageImageItem";
import { PdfToImageCard } from "./components/PdfToImageCard";
import { PdfToImageControlBar } from "./components/PdfToImageControlBar";
import { usePdfToImage } from "./hooks/usePdfToImage";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function PdfToImagePage() {
  const { state, actions } = usePdfToImage();
  const { file, format, pages, status, isZipping } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });
  const isBusy = status === "rendering" || isZipping;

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
          <PdfToImageCard
            fileName={file.name}
            fileSize={file.size}
            pageCount={pages.length}
            isBusy={isBusy}
            onClearFile={actions.clearFile}
            footer={
              <PdfToImageControlBar
                format={format}
                pageCount={pages.length}
                isBusy={isBusy}
                isZipping={isZipping}
                onFormatChange={actions.setFormat}
                onDownloadAllZip={actions.downloadAllZip}
              />
            }
          >
            {status === "rendering" && (
              <p role="status" className="text-ink-secondary px-4 py-12 text-center text-sm">
                Merender halaman PDF menjadi gambar…
              </p>
            )}

            {status === "error" && (
              <p role="alert" className="px-4 py-12 text-center text-sm text-red-600">
                Gagal memuat atau merender file PDF.
              </p>
            )}

            {status === "ready" && (
              <ul className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4">
                {pages.map((page) => (
                  <PdfPageImageItem
                    key={page.pageNumber}
                    page={page}
                    format={format}
                    disabled={isBusy}
                    onDownload={actions.downloadSingle}
                  />
                ))}
              </ul>
            )}
          </PdfToImageCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-to-image" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
