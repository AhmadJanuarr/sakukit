import { Button } from "@/shared/components/ui/Button";
import { useId } from "react";
import { LuFiles, LuTrash2 } from "react-icons/lu";

interface ControlBarProps {
  outputName: string;
  onOutputNameChange: (value: string) => void;
  onClearFiles: () => void;
  onMergeClick?: () => void;
  filesLength?: number;
}

export const ControlBar = ({
  outputName,
  onOutputNameChange,
  onClearFiles,
  onMergeClick,
  filesLength = 0,
}: ControlBarProps) => {
  const outputNameId = useId();

  return (
    <div className="border-line-strong bg-base-primary border-t p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" size="sm" onClick={onClearFiles}>
          <LuTrash2 aria-hidden="true" />
          Hapus semua
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:ml-auto sm:flex-row sm:items-center">
          <label htmlFor={outputNameId} className="text-ink-secondary shrink-0 text-xs">
            Nama hasil
          </label>

          <input
            id={outputNameId}
            type="text"
            value={outputName}
            onChange={(event) => {
              onOutputNameChange(event.currentTarget.value);
            }}
            spellCheck={false}
            className="border-line-strong bg-base-secondary text-ink-primary focus:ring-action-primary/20 h-11 w-full min-w-0 rounded-xl border px-3 text-sm outline-none focus:ring-2 sm:h-9"
          />
        </div>

        <Button type="button" size="sm" onClick={onMergeClick} disabled={filesLength < 2}>
          <LuFiles aria-hidden="true" />
          Gabungkan PDF
        </Button>
      </div>

      <p className="text-ink-secondary mt-3 text-xs leading-5">
        Silakan atur urutan berkas dan nama hasil sebelum menggabungkan.
      </p>
    </div>
  );
};
