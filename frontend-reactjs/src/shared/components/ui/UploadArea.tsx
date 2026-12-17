import { ChangeEventHandler, useRef } from "react";
import { LuCloudUpload, LuFilePlus } from "react-icons/lu";
import { Button } from "./Button";

interface UploadAreaProps {
  headingText: string;
  description: string;
  accept: string;
  onChangeHandler: ChangeEventHandler<HTMLInputElement>;
  multiple?: boolean;
  disabled?: boolean;
}

export const UploadArea = ({
  onChangeHandler,
  headingText,
  description,
  accept,
  multiple = true,
  disabled = false,
}: UploadAreaProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleContainerClick = (e: React.MouseEvent) => {
    if (disabled) return;

    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("label")) {
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={handleContainerClick}
      className="group z-0 flex min-h-54 w-full cursor-pointer flex-col items-center justify-center gap-3 px-2 py-6 text-center sm:flex-row sm:gap-6 sm:py-8 sm:text-left lg:min-h-64 lg:px-4"
    >
      <div className="bg-base-accent border-line-strong rounded-full border p-3 sm:p-4">
        <LuCloudUpload className="text-action-primary size-6 sm:size-8" />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <span className="group-hover:text-ink-accent font-heading text-md lg:text-lg">{headingText}</span>
        <span className="text-ink-secondary text-xs italic">{description}</span>
      </div>
      <div className="w-full sm:w-auto">
        <Button
          type="button"
          variant="secondary"
          className="size-8 w-full"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <LuFilePlus /> Pilih file
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          className="hidden"
          aria-label={headingText}
          onChange={onChangeHandler}
        />
      </div>
    </div>
  );
};
