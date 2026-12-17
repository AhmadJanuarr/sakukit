import { Button, buttonVariants } from "@/shared/components/ui/Button";
import { type ChangeEvent, useId, useState } from "react";
import { FaCompress } from "react-icons/fa6";
import { LuInfo, LuPlus, LuTrash2 } from "react-icons/lu";
import { PiCaretDownBold } from "react-icons/pi";

import { cn } from "@/shared/utils/class-names";
import { QUALITY_LEVELS, QualityGuide } from "./QualityGuide";

interface ControlBarProps {
  compressedResults: { name: string; url: string; newSize: number }[];

  isProcessing: boolean;
  quality: number;
  onClearFiles: () => void;
  onProcess: () => void;
  onQualityChange: (quality: number) => void;
  onDownloadAll: () => void;
  onAddFiles: (files: File[]) => void;
  files: File[];
}

export const ControlBar = ({
  files,
  compressedResults,
  isProcessing,
  quality,
  onQualityChange,
  onClearFiles,
  onProcess,
  onDownloadAll,
  onAddFiles,
}: ControlBarProps) => {
  const [isQualityGuideOpen, setIsQualityGuideOpen] = useState(false);
  const qualityId = useId();
  const qualityDescriptionId = `${qualityId}-description`;
  const qualityGuideId = `${qualityId}-guide`;
  const selectedQuality = QUALITY_LEVELS.find((level) => level.value === quality);

  const hasResults = compressedResults.length > 0;

  const handleAddFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = "";
    if (selectedFiles.length > 0) onAddFiles(selectedFiles);
  };

  return (
    <div className="p-2">
      <div className="border-line-strong bg-base-secondary text-ink-primary flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-1 sm:justify-start sm:gap-4 sm:px-0">
          <label
            htmlFor="file-upload"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer")}
          >
            <LuPlus className="size-4" />
            <span>Tambah Gambar</span>
          </label>
          <input className="hidden" type="file" multiple accept="image/*" id="file-upload" onChange={handleAddFiles} />
          <Button
            variant="ghost"
            onClick={onClearFiles}
            size="sm"
            disabled={files.length === 0}
            className="text-ink-danger hover:text-ink-danger text-xs disabled:opacity-40"
          >
            <LuTrash2 className="size-3.5" />
            <span>Hapus Semua</span>
          </Button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <div className="flex items-center gap-1">
              <label htmlFor={qualityId} className="text-ink-secondary text-xs">
                Kualitas
              </label>
              <Button
                type="button"
                variant="ghost"
                aria-label="Panduan level kualitas gambar"
                aria-expanded={isQualityGuideOpen}
                aria-controls={qualityGuideId}
                onClick={() => setIsQualityGuideOpen((isOpen) => !isOpen)}
                className="px-1"
              >
                <LuInfo aria-hidden="true" className="text-ink-accent" />
              </Button>
            </div>
            <div className="group relative">
              <select
                id={qualityId}
                aria-describedby={qualityDescriptionId}
                value={quality}
                onChange={(e) => onQualityChange(Number(e.target.value))}
                className="border-line-strong bg-base-secondary focus:ring-action-primary/20 h-9 cursor-pointer appearance-none rounded-xl border pr-8 pl-3 text-xs transition-colors outline-none focus:ring-2 sm:w-32"
              >
                {QUALITY_LEVELS.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
              <PiCaretDownBold className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 opacity-50" />
            </div>
          </div>
          {hasResults ? (
            <Button onClick={onDownloadAll} size="sm">
              Download Semua
            </Button>
          ) : (
            <Button onClick={onProcess} disabled={isProcessing} size="sm">
              <FaCompress /> {isProcessing ? "Mengompres..." : "Mulai Kompres"}
            </Button>
          )}
        </div>
      </div>

      <p id={qualityDescriptionId} aria-live="polite" className="text-ink-secondary mt-2 px-1 text-xs leading-5">
        <span className="text-ink-primary font-medium">Kualitas {selectedQuality?.label.toLowerCase()}: </span>
        {selectedQuality?.description} Pengaturan ini berlaku untuk JPG/WEBP.
      </p>

      <QualityGuide id={qualityGuideId} isOpen={isQualityGuideOpen} quality={quality} />
    </div>
  );
};
