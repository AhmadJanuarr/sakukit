import { useObjectUrls } from "@/shared/hooks/useObjectUrls";
import { ControlBar } from "./ControlBar";
import { QueueList } from "./QueueList";

interface ImageQueueProps {
  files: File[];
  pendingFileCount?: number;
  isProcessing: boolean;
  quality: number;
  compressedResults: { name: string; url: string; newSize: number }[];
  onRemoveFile: (index: number) => void;
  onClearFiles: () => void;
  onProcess: () => void;
  onDownloadFile: (url: string, fileName: string) => void;
  onDownloadAll: () => void;
  onQualityChange: (quality: number) => void;
  onAddFiles: (files: File[]) => void;
}

export const ImageQueue = ({
  onRemoveFile,
  onClearFiles,
  onProcess,
  onDownloadFile,
  onDownloadAll,
  onQualityChange,
  onAddFiles,
  files,
  compressedResults,
  quality,
  isProcessing,
  pendingFileCount,
}: ImageQueueProps) => {
  const imageUrls = useObjectUrls(files);

  return (
    <section className="border-line-strong shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
      <QueueList
        files={files}
        compressedResults={compressedResults}
        imageUrls={imageUrls}
        onRemoveFile={onRemoveFile}
        onDownloadFile={onDownloadFile}
        isProcessing={isProcessing}
        pendingFileCount={pendingFileCount}
      />
      <ControlBar
        files={files}
        compressedResults={compressedResults}
        isProcessing={isProcessing}
        quality={quality}
        onQualityChange={onQualityChange}
        onClearFiles={onClearFiles}
        onProcess={onProcess}
        onDownloadAll={onDownloadAll}
        onAddFiles={onAddFiles}
      />
    </section>
  );
};
