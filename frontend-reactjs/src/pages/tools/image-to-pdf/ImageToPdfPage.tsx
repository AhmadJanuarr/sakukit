import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { DownloadBlob } from "@/shared/utils/download-file";
import { ImageCardItem } from "./components/ImageCardItem";
import { ImageListCard } from "./components/ImageListCard";
import { ImageToPdfControlBar } from "./components/ImageToPdfControlBar";
import { useImageToPdf } from "./hooks/useImageToPdf";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";

export default function ImageToPdfPage() {
  const { state, actions } = useImageToPdf();
  const { items, pageSize, outputName, isProcessing } = state;

  useUnsavedChangesWarning({ hasUnsavedFiles: items.length > 0 });

  const handleConvert = async () => {
    const result = await actions.convert();
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    DownloadBlob(result.blob, result.fileName);
    toast.success(`Berhasil membuat PDF (${result.pageCount} halaman)!`);
  };

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas gambar ke sini atau klik untuk memilih"
            description="Format JPG, PNG, WebP • Maks. 10 MB/berkas • Hingga 30 gambar"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {items.length > 0 && (
          <ImageListCard
            count={items.length}
            isProcessing={isProcessing}
            onClearAll={actions.clearAll}
            footer={
              <ImageToPdfControlBar
                pageSize={pageSize}
                outputName={outputName}
                isProcessing={isProcessing}
                canConvert={items.length > 0}
                onPageSizeChange={actions.setPageSize}
                onOutputNameChange={actions.setOutputName}
                onConvert={handleConvert}
              />
            }
          >
            {items.map((item, index) => (
              <ImageCardItem
                key={item.id}
                item={item}
                index={index}
                total={items.length}
                isProcessing={isProcessing}
                onMove={actions.moveItem}
                onRemove={actions.removeItem}
              />
            ))}
          </ImageListCard>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/image-to-pdf" isVisible />
        </div>
      </section>
    </ToolPageLayout>
  );
}
