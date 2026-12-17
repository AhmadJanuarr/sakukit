import { useState } from "react";
import JSZip from "jszip";
import { toast } from "sonner";
import { ToolPageLayout } from "@/shared/components/layouts/ToolPageLayout";
import { RecommendedTools } from "@/shared/components/RecommendedTools";
import { Button } from "@/shared/components/ui/Button";
import { DropzoneContainer } from "@/shared/components/ui/DropzoneContainer";
import { UploadArea } from "@/shared/components/ui/UploadArea";
import { useUnsavedChangesWarning } from "@/shared/hooks/useUnsavedChangesWarning";
import { DownloadBlob } from "@/shared/utils/download-file";
import { FormatBytes } from "@/shared/utils/format-bytes";
import { TargetSizePanel } from "./components/TargetSizePanel";
import { useImageCompress } from "./hooks/useImageCompress";
import { compressImageToTargetKb, type TargetImageFormat } from "./utils/compress-to-target";
import { LuImage, LuTrash2 } from "react-icons/lu";

export default function ImageCompressPage() {
  const { state, actions } = useImageCompress();
  const [targetKb, setTargetKb] = useState(50);
  const [bytesPerKb, setBytesPerKb] = useState<1024 | 1000>(1024);
  const [targetFormat, setTargetFormat] = useState<TargetImageFormat>("jpeg");
  const [isTargeting, setIsTargeting] = useState(false);

  const hasFiles = state.files.length > 0;
  useUnsavedChangesWarning({ hasUnsavedFiles: hasFiles });

  const handleCompressToTarget = async () => {
    if (!hasFiles) return;
    setIsTargeting(true);
    try {
      const ext = targetFormat === "jpeg" ? "jpg" : targetFormat;

      if (state.files.length === 1) {
        const file = state.files[0];
        const blob = await compressImageToTargetKb(file, targetKb, targetFormat, bytesPerKb);
        const baseName = file.name.replace(/\.[^.]+$/, "");
        DownloadBlob(blob, `${baseName}-${targetKb}kb.${ext}`);
      } else {
        const zip = new JSZip();
        const usedNames = new Set<string>();

        for (const file of state.files) {
          const blob = await compressImageToTargetKb(file, targetKb, targetFormat, bytesPerKb);
          const baseName = file.name.replace(/\.[^.]+$/, "");
          let fileName = `${baseName}-${targetKb}kb.${ext}`;
          let counter = 1;
          while (usedNames.has(fileName)) {
            fileName = `${baseName}-${targetKb}kb (${counter}).${ext}`;
            counter += 1;
          }
          usedNames.add(fileName);
          zip.file(fileName, blob);
        }

        const zipBlob = await zip.generateAsync({ type: "blob" });
        DownloadBlob(zipBlob, `compressed-images-${targetKb}kb.zip`);
      }

      toast.success(`${state.files.length} gambar berhasil dikompres ke ≤ ${targetKb} KB!`);
    } catch {
      toast.error("Gagal mengompres gambar ke target ukuran.");
    } finally {
      setIsTargeting(false);
    }
  };

  return (
    <ToolPageLayout>
      <section className="flex min-w-0 flex-1 flex-col">
        <DropzoneContainer dragHandler={actions.handleEventDrop}>
          <UploadArea
            headingText="Tarik dan lepas gambar ke sini atau klik pilih"
            description="Maks. 5 MB/file • Maks. 5 gambar"
            accept="image/jpeg,image/png,image/gif,image/webp"
            disabled={isTargeting}
            onChangeHandler={actions.handleFileInputChange}
          />
        </DropzoneContainer>

        {hasFiles && (
          <div className="space-y-4 pt-4 sm:pt-6">
            <div className="border-line-strong bg-base-secondary rounded-xl border">
              <div className="border-line-strong flex items-center justify-between border-b px-4 py-3 text-xs">
                <span className="font-medium">{state.files.length} gambar dipilih</span>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-ink-danger"
                  size="xs"
                  onClick={actions.clearAllFiles}
                  disabled={isTargeting}
                >
                  Hapus semua
                </Button>
              </div>
              <ul className="divide-line-light divide-y">
                {state.files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <LuImage aria-hidden="true" className="text-ink-accent mt-0.5 size-4 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-ink-primary truncate text-sm font-medium" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-ink-secondary mt-0.5 text-xs">{FormatBytes(file.size)}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isTargeting}
                      onClick={() => actions.removeFile(index)}
                    >
                      <LuTrash2 aria-hidden="true" className="text-ink-danger size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>

            <TargetSizePanel
              targetKb={targetKb}
              bytesPerKb={bytesPerKb}
              format={targetFormat}
              isProcessing={isTargeting}
              hasFiles={hasFiles}
              fileCount={state.files.length}
              onTargetKbChange={setTargetKb}
              onBytesPerKbChange={setBytesPerKb}
              onFormatChange={setTargetFormat}
              onCompressTarget={handleCompressToTarget}
            />
          </div>
        )}

        <div className="mt-auto pt-6">
          <RecommendedTools currentPath="/tools/image-compress" isVisible={true} />
        </div>
      </section>
    </ToolPageLayout>
  );
}
