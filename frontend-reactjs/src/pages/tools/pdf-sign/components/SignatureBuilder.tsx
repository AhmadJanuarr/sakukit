import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { SIGNATURE_COLORS, SIGNATURE_FONTS } from "../hooks/usePdfSign";
import type { SignatureInputMode } from "../types";

const MODE_OPTIONS: { value: SignatureInputMode; label: string }[] = [
  { value: "type", label: "Ketik Nama" },
  { value: "draw", label: "Coret Tangan" },
  { value: "upload", label: "Unggah Gambar" },
];

interface SignatureBuilderProps {
  mode: SignatureInputMode;
  typedName: string;
  fontId: string;
  color: string;
  uploadedDataUrl: string;
  isProcessing: boolean;
  onModeChange: (mode: SignatureInputMode) => void;
  onTypedNameChange: (name: string) => void;
  onFontChange: (fontId: string) => void;
  onColorChange: (color: string) => void;
  onDrawnChange: (dataUrl: string) => void;
  onUploadedChange: (dataUrl: string) => void;
}

export function SignatureBuilder({
  mode,
  typedName,
  fontId,
  color,
  uploadedDataUrl,
  isProcessing,
  onModeChange,
  onTypedNameChange,
  onFontChange,
  onColorChange,
  onDrawnChange,
  onUploadedChange,
}: SignatureBuilderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const getPointerPos = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const { x, y } = getPointerPos(event);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      onDrawnChange(canvasRef.current.toDataURL("image/png"));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onDrawnChange("");
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar (PNG/JPG).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onUploadedChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-ink-secondary block text-xs">Jenis tanda tangan</span>
        <div
          role="radiogroup"
          aria-label="Jenis tanda tangan"
          className="border-line-strong bg-base-secondary/50 grid w-full grid-cols-3 gap-0.5 rounded-sm border p-0.5"
        >
          {MODE_OPTIONS.map((option) => {
            const isActive = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isProcessing}
                onClick={() => onModeChange(option.value)}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-2 text-xs transition-colors sm:h-8",
                  "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
                  isActive
                    ? "border-ink-accent/25 bg-base-accent text-ink-accent"
                    : "border-line-light bg-base-secondary text-ink-secondary enabled:hover:bg-base-primary",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === "type" && (
        <div className="space-y-3">
          <label className="text-ink-secondary block space-y-1.5 text-xs">
            <span>Nama lengkap</span>
            <input
              type="text"
              value={typedName}
              disabled={isProcessing}
              placeholder="Ketik nama Anda…"
              onChange={(event) => onTypedNameChange(event.target.value)}
              className="bg-base-primary w-full rounded border px-3 py-2 text-sm disabled:opacity-50"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-ink-secondary block text-xs">Pilih gaya tanda tangan</span>
            <div className="border-line-light bg-base-primary divide-line-light divide-y rounded-lg border">
              {SIGNATURE_FONTS.map((font) => {
                const isSelected = font.id === fontId;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onFontChange(font.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between px-3 py-2.5 text-left transition",
                      isSelected ? "bg-base-accent/40" : "hover:bg-base-secondary/60",
                    )}
                  >
                    <span className="text-xl italic" style={{ fontFamily: font.css, color }}>
                      {typedName.trim() || "Tanda Tangan"}
                    </span>
                    <span className="text-ink-secondary text-[11px]">{font.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {mode === "draw" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-secondary">Coret tanda tangan di kotak bawah</span>
            <Button type="button" variant="destructive" size="xs" onClick={clearCanvas}>
              Hapus
            </Button>
          </div>
          <canvas
            ref={canvasRef}
            width={480}
            height={160}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="border-line-strong w-full cursor-crosshair touch-none rounded-lg border bg-white"
          />
        </div>
      )}

      {mode === "upload" && (
        <div className="space-y-2 text-xs">
          <span className="text-ink-secondary block">Unggah gambar tanda tangan (PNG/JPG)</span>
          <label className="border-line-strong bg-base-primary hover:bg-base-secondary flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
            {uploadedDataUrl ? (
              <img src={uploadedDataUrl} alt="Tanda tangan" className="max-h-24 object-contain" />
            ) : (
              <span className="text-ink-secondary">Klik untuk memilih gambar tanda tangan</span>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,.png,.jpg,.jpeg"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
        </div>
      )}

      {mode !== "upload" && (
        <div className="flex items-center gap-3">
          <span className="text-ink-secondary text-xs">Warna tinta:</span>
          <div className="flex items-center gap-2">
            {SIGNATURE_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => onColorChange(c.value)}
                aria-label={`Warna ${c.label}`}
                className={cn(
                  "h-6 w-6 cursor-pointer rounded-full border transition-transform hover:scale-110",
                  color === c.value ? "ring-ink-accent ring-2 ring-offset-2" : "border-line-strong",
                )}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
