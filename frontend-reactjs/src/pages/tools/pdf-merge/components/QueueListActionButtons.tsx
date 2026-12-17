import { Button } from "@/shared/components/ui/Button";
import { LuArrowDown, LuArrowUp, LuX } from "react-icons/lu";

interface QueueListActionButtonsProps {
  file: File;
  index: number;
  filesLength: number;
  onMoveFileUp: () => void;
  onMoveFileDown: () => void;
  onRemoveFile: (file: File) => void;
}

export const QueueListActionButtons = ({
  index,
  filesLength,
  onMoveFileUp,
  onMoveFileDown,
  onRemoveFile,
  file,
}: QueueListActionButtonsProps) => {
  return (
    <div className="ml-auto flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="hidden md:flex"
        disabled={index === 0}
        aria-label={`Pindahkan ${file.name} ke atas`}
        onClick={onMoveFileUp}
      >
        <LuArrowUp aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="hidden md:flex"
        disabled={index === filesLength - 1}
        aria-label={`Pindahkan ${file.name} ke bawah`}
        onClick={onMoveFileDown}
      >
        <LuArrowDown aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Hapus ${file.name}`}
        onClick={() => onRemoveFile(file)}
      >
        <LuX aria-hidden="true" />
      </Button>
    </div>
  );
};
