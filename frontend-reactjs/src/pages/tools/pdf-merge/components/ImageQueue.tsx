import { ControlBar } from "./ControlBar";
import { QueueList, type QueueListProps } from "./QueueList";

interface ImageQueueProps extends QueueListProps {
  outputName: string;
  filesLength?: number;
  onOutputNameChange: (value: string) => void;
  onClearFiles: () => void;
  onMergeClick?: () => void;
}

export const ImageQueue = ({
  files,
  outputName,
  onOutputNameChange,
  onReorderFile,
  onMoveFile,
  onRemoveFile,
  onClearFiles,
  onMergeClick,
  filesLength,
}: ImageQueueProps) => {
  return (
    <div
      aria-label="Berkas PDF yang akan digabungkan"
      className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border"
    >
      <QueueList files={files} onReorderFile={onReorderFile} onMoveFile={onMoveFile} onRemoveFile={onRemoveFile} />
      <ControlBar
        outputName={outputName}
        onOutputNameChange={onOutputNameChange}
        onClearFiles={onClearFiles}
        onMergeClick={onMergeClick}
        filesLength={filesLength}
      />
    </div>
  );
};
