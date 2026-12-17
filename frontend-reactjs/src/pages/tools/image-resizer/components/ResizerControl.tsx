import { Button } from "@/shared/components/ui/Button";
import { useState } from "react";
import { LuLock, LuLockOpen } from "react-icons/lu";
import { IMAGE_PRESETS, type SizePreset } from "../utils/image-transform";
import { useModalStore } from "@/shared/stores/useModalStore";

interface ResizerControlsProps {
  width: number;
  height: number;
  originalSize: { width: number; height: number } | null;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  onWidthChange: (width: number) => void;
  onHeightChange: (height: number) => void;
  onRotate?: (delta: number) => void;
  onToggleFlipH?: () => void;
  onToggleFlipV?: () => void;
  onCancel: () => void;
  onResize: () => void;
  isResizing: boolean;
}

export const ResizerControls = ({
  width,
  height,
  originalSize,
  rotation = 0,
  flipH = false,
  flipV = false,
  isResizing,
  onCancel,
  onWidthChange,
  onHeightChange,
  onRotate,
  onToggleFlipH,
  onToggleFlipV,
  onResize,
}: ResizerControlsProps) => {
  const [isLocked, setIsLocked] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const handleWidthChange = (newWidth: number) => {
    onWidthChange(newWidth);
    if (isLocked && width > 0 && height > 0) {
      const ratio = height / width;
      onHeightChange(Math.round(newWidth * ratio));
    }
    setActivePreset(null);
  };

  const handleHeightChange = (newHeight: number) => {
    if (isLocked && width > 0 && height > 0) {
      const ratio = width / height;
      onWidthChange(Math.round(newHeight * ratio));
    }
    onHeightChange(newHeight);
    setActivePreset(null);
  };

  const handlePresetClick = (preset: SizePreset) => {
    onWidthChange(preset.width);
    onHeightChange(preset.height);
    setActivePreset(preset.id);
  };

  const handleReset = () => {
    if (originalSize) {
      onWidthChange(originalSize.width);
      onHeightChange(originalSize.height);
      setActivePreset(null);
    }
  };

  const { openModal, closeModal } = useModalStore();
  const handleCancelFile = () => {
    openModal({
      title: "Apakah Anda yakin ingin membatalkan?",
      content: (
        <div className="space-y-4">
          <p className="text-ink-secondary text-sm">
            Semua perubahan yang belum disimpan akan hilang. Apakah Anda yakin ingin membatalkan?
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="border-line-strong text-ink-primary hover:bg-base-primary rounded-lg border px-4 py-2 text-xs font-medium lg:text-sm"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onCancel();
              }}
              className="bg-ink-danger rounded-lg px-4 py-2 text-xs font-medium text-white hover:opacity-90 lg:text-sm"
            >
              Ya, Batalkan
            </button>
          </div>
        </div>
      ),
    });
  };
  return (
    <div className="flex w-full shrink-0 flex-col justify-between rounded-xl p-5 md:w-85">
      <div className="flex flex-col gap-6">
        <div className="flex items-end gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-xs font-medium">Lebar (px)</label>
            <input
              type="number"
              value={width || ""}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              className="border-line-light bg-base-primary text-ink-primary focus:border-action-primary w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none"
            />
          </div>
          <button
            onClick={() => setIsLocked(!isLocked)}
            className={`bg-base-primary border-line-light flex h-9.5 w-9.5 items-center justify-center rounded-lg border transition-colors ${
              isLocked ? "border-action-primary/30" : "hover:text-action-primary"
            }`}
            title={isLocked ? "Buka Kunci Presisi" : "Kunci Presisi"}
          >
            {isLocked ? <LuLock size={16} /> : <LuLockOpen size={16} />}
          </button>
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-xs font-medium">Tinggi (px)</label>
            <input
              type="number"
              value={height || ""}
              onChange={(e) => handleHeightChange(Number(e.target.value))}
              className="border-line-light bg-base-primary text-ink-primary focus:border-action-primary w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Preset Ukuran</label>
            <button
              onClick={handleReset}
              className="text-action-primary text-xs font-medium hover:underline"
              disabled={!originalSize}
            >
              Reset ke Asli
            </button>
          </div>

          {(
            [
              { key: "umum", title: "Umum" },
              { key: "sosmed", title: "Sosmed & Profil" },
              { key: "pasfoto", title: "Pas Foto" },
            ] as const
          ).map((group) => (
            <div key={group.key} className="space-y-1.5">
              <span className="text-ink-secondary block text-[11px] font-medium">{group.title}</span>
              <div className="flex flex-wrap gap-1.5">
                {IMAGE_PRESETS.filter((p) => p.category === group.key).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      activePreset === preset.id
                        ? "border-action-primary bg-ink-accent text-base-primary"
                        : "border-line-light bg-base-primary hover:border-action-primary"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {onRotate && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Putar & Balik ({rotation}°)</span>
            <div className="flex flex-wrap gap-1.5">
              <Button type="button" size="xs" variant="outline" disabled={isResizing} onClick={() => onRotate(-90)}>
                ↺ -90°
              </Button>
              <Button type="button" size="xs" variant="outline" disabled={isResizing} onClick={() => onRotate(90)}>
                ↻ +90°
              </Button>
              {onToggleFlipH && (
                <Button
                  type="button"
                  size="xs"
                  variant={flipH ? "secondary" : "outline"}
                  disabled={isResizing}
                  onClick={onToggleFlipH}
                >
                  ⇄ Horizontal
                </Button>
              )}
              {onToggleFlipV && (
                <Button
                  type="button"
                  size="xs"
                  variant={flipV ? "secondary" : "outline"}
                  disabled={isResizing}
                  onClick={onToggleFlipV}
                >
                  ⇅ Vertikal
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="border-line-light mt-8 flex w-full justify-end gap-3 border-t pt-5">
        <Button variant="outline" size="sm" onClick={handleCancelFile} disabled={isResizing}>
          Batal
        </Button>
        <Button variant="secondary" size="sm" onClick={onResize} disabled={isResizing || !width || !height}>
          {isResizing ? "Memproses..." : "Resize Gambar"}
        </Button>
      </div>
    </div>
  );
};
