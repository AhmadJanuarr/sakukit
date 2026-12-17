import { useState } from "react";
import type { Area } from "react-easy-crop";
import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";
import { DownloadBlob } from "@/shared/utils/download-file";
import { ImagePreview } from "./components/ImagePreview";
import { ResizerControls } from "./components/ResizerControl";
import { useImageResizer } from "./hooks/useImageResizer";
import { exportTransformedImage } from "./utils/image-transform";

export default function ImageResizerPage() {
  const {
    actions,
    state,
    isResizing,
    width,
    height,
    originalSize,
    setWidth,
    setHeight,
    handleClearAll,
    onCropComplete,
  } = useImageResizer();

  const [cropPixels, setCropPixels] = useState<Area | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const hasFiles = state.files.length > 0;
  useUnsavedChangesWarning({ hasUnsavedFiles: hasFiles });

  const handleCropDone = (croppedArea: Area, croppedAreaPixels: Area) => {
    setCropPixels(croppedAreaPixels);
    onCropComplete(croppedArea, croppedAreaPixels);
  };

  const onExecuteResize = async () => {
    const file = state.files[0];
    if (!file) return;

    setIsExporting(true);
    try {
      const blob = await exportTransformedImage(file, cropPixels, width, height, {
        rotation,
        flipH,
        flipV,
      });
      const ext = file.name.split(".").pop() || "png";
      const baseName = file.name.replace(/\.[^.]+$/, "");
      DownloadBlob(blob, `${baseName}-${width}x${height}.${ext}`);
      toast.success("Gambar berhasil diproses dan diunduh!");
    } catch {
      toast.error("Gagal memproses gambar.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetAll = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropPixels(null);
    handleClearAll();
  };

  const busy = isResizing || isExporting;

  return (
    <ToolPageLayout>
      <section className="flex flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          {!hasFiles ? (
            <UploadArea
              headingText="Tarik dan lepas gambar ke sini atau klik pilih"
              description="Maks. 5 MB/file • Maks. 5 gambar"
              accept="image/jpeg,image/png,image/gif,image/webp"
              disabled={state.isProcessing}
              onChangeHandler={actions.handleFileInputChange}
            />
          ) : (
            <div className="flex w-full flex-col gap-4 p-3">
              <div className="flex min-h-105 flex-col gap-4 md:flex-row">
                <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl">
                  <ImagePreview
                    file={state.files[0]}
                    targetHeight={height}
                    targetWidth={width}
                    rotation={rotation}
                    flipH={flipH}
                    flipV={flipV}
                    onCropComplete={handleCropDone}
                  />
                </div>

                <ResizerControls
                  width={width}
                  height={height}
                  originalSize={originalSize}
                  rotation={rotation}
                  flipH={flipH}
                  flipV={flipV}
                  onWidthChange={setWidth}
                  onHeightChange={setHeight}
                  onRotate={(delta) => setRotation((prev) => (prev + delta + 360) % 360)}
                  onToggleFlipH={() => setFlipH((prev) => !prev)}
                  onToggleFlipV={() => setFlipV((prev) => !prev)}
                  onCancel={handleResetAll}
                  onResize={onExecuteResize}
                  isResizing={busy}
                />
              </div>
            </div>
          )}
        </DropzoneContainer>
        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/image-resizer" isVisible={true} />
        </div>
      </section>
    </ToolPageLayout>
  );
}
