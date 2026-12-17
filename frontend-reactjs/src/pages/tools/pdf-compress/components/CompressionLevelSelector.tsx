import { cn } from "@/shared/utils/class-names";
import { LuCheck } from "react-icons/lu";
import { COMPRESSION_OPTIONS, type CompressionLevel, type CompressionOption } from "../hooks/usePdfCompress";

interface CompressionLevelSelectorProps {
  options?: CompressionOption[];
  value: CompressionLevel;
  isDisabled: boolean;
  onChange: (level: CompressionLevel) => void;
}

export const CompressionLevelSelector = ({
  options = COMPRESSION_OPTIONS,
  value,
  isDisabled,
  onChange,
}: CompressionLevelSelectorProps) => {
  return (
    <div className="space-y-2">
      <p id="compression-level-label" className="text-ink-primary text-xs font-medium">
        Tingkat kompresi
      </p>

      <div
        role="radiogroup"
        aria-labelledby="compression-level-label"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {options.map((option) => {
          const isSelected = value === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isDisabled}
              onClick={() => onChange(option.id)}
              className={cn(
                "focus-visible:outline-ink-accent flex min-h-11 flex-col items-start justify-between rounded-sm border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
                isSelected
                  ? "border-ink-accent bg-base-secondary"
                  : "border-line-strong bg-base-secondary/50 hover:border-ink-secondary",
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-ink-primary text-sm font-medium">{option.title}</span>
                {isSelected && <LuCheck aria-hidden="true" className="text-ink-accent size-4 shrink-0" />}
              </span>
              <span className="text-ink-secondary mt-1 text-xs">{option.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
