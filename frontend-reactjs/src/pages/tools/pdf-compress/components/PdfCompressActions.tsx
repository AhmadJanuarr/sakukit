import { Button } from "@/shared/components/ui/Button";
import { LuDownload } from "react-icons/lu";

interface PdfCompressActionsProps {
  isCompressing: boolean;
  hasFiles: boolean;
  successfulCount: number;
  onCompress: () => void;
  onDownloadAll: () => void;
}

export const PdfCompressActions = ({
  isCompressing,
  hasFiles,
  successfulCount,
  onCompress,
  onDownloadAll,
}: PdfCompressActionsProps) => {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button type="button" className="w-full md:w-auto" disabled={isCompressing || !hasFiles} onClick={onCompress}>
        {isCompressing ? "Mengompres..." : "Compress PDF"}
      </Button>

      {successfulCount > 1 && (
        <Button
          type="button"
          variant="secondary"
          className="w-full md:w-auto"
          disabled={isCompressing}
          onClick={onDownloadAll}
        >
          <LuDownload aria-hidden="true" className="size-4" />
          <span>Download ZIP ({successfulCount} File)</span>
        </Button>
      )}
    </div>
  );
};
