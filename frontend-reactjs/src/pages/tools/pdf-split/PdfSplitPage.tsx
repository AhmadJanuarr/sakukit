import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { PageGrid } from "./components/PageGrid";
import { SplitControlBar } from "./components/SplitControlBar";
import { usePdfSplit } from "./hooks/usePdfSplit";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";
import { DownloadBlob } from "@/shared/utils/download-file";
import { FormatBytes } from "@/shared/utils/format-bytes";

export default function PdfSplitPage() {
  const { state, actions } = usePdfSplit();
  const { file, preview, totalPages, config, plan, highlightedPages, outputName, isProcessing } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: Boolean(file) });

  const handleSplit = async () => {
    const result = await actions.split();

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    DownloadBlob(result.blob, result.fileName);
    toast.success(
      result.fileCount === 1
        ? "PDF berhasil dipotong!"
        : `PDF berhasil dipotong menjadi ${result.fileCount} file (ZIP)`,
    );
  };

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
            description="Format PDF • Maks. 5 MB • 1 berkas"
            accept="application/pdf,.pdf"
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {file && (
          <section className="flex flex-1 flex-col justify-between pt-6">
            <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
              <header className="border-line-strong flex flex-wrap items-center justify-between gap-1.5 border-b px-3 py-3 text-xs sm:gap-2 sm:px-4 sm:py-4">
                <p className="min-w-0 truncate" title={file.name}>
                  <span>{file.name}</span> · {FormatBytes(file.size)}
                  {preview.status === "ready" && ` · ${totalPages} halaman`}
                </p>
                <p className="text-ink-secondary">Klik halaman untuk memilih</p>
              </header>

              {preview.status === "loading" && (
                <p role="status" className="text-ink-secondary px-4 py-12 text-center text-sm">
                  Memuat halaman…
                </p>
              )}

              {preview.status === "error" && (
                <p role="alert" className="px-4 py-12 text-center text-sm text-red-600">
                  {preview.message}
                </p>
              )}

              {preview.status === "ready" && (
                <>
                  <PageGrid
                    key={`${file.name}:${file.size}:${file.lastModified}`}
                    pdf={preview.pdf}
                    highlightedPages={highlightedPages}
                    selectable={!isProcessing}
                    onTogglePage={actions.togglePage}
                  />
                  <SplitControlBar
                    config={config}
                    totalPages={totalPages}
                    plan={plan}
                    outputName={outputName}
                    isProcessing={isProcessing}
                    actions={actions}
                    onSplit={handleSplit}
                  />
                </>
              )}
            </div>
          </section>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/pdf-split" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
