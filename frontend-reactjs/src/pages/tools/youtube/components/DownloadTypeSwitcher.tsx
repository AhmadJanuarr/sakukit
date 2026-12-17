import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";

interface DownloadTypeSwitcherProps {
  isSubmitting: boolean;
  isDownloading: boolean;
  selectedDownloadOption: "video" | "audio";
  setSelectedDownloadOption: (option: "video" | "audio") => void;
}

export const DownloadTypeSwitcher = ({
  selectedDownloadOption,
  setSelectedDownloadOption,
  isSubmitting,
  isDownloading,
}: DownloadTypeSwitcherProps) => {
  return (
    <div
      role="group"
      aria-label="Jenis unduhan"
      className="border-line-strong bg-base-secondary/50 mb-4 grid w-full max-w-sm grid-cols-2 gap-0.5 rounded-sm border p-0.5 sm:mb-6"
    >
      {(["video", "audio"] as const).map((option) => {
        const isActive = selectedDownloadOption === option;

        return (
          <button
            key={option}
            type="button"
            aria-pressed={isActive}
            disabled={isSubmitting || isDownloading}
            onClick={() => setSelectedDownloadOption(option)}
            className={cn(
              "relative flex h-11 cursor-pointer items-center justify-center rounded-xs border px-4 text-sm transition-colors sm:h-8",
              "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              isActive
                ? "border-ink-accent/25 bg-base-accent text-ink-accent"
                : "border-line-light bg-base-secondary text-ink-secondary enabled:hover:bg-base-primary",
            )}
          >
            {option === "video" ? "Video" : "Audio"}
          </button>
        );
      })}
    </div>
  );
};
