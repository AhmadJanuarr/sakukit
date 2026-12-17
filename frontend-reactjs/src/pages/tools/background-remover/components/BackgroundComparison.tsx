interface BackgroundComparisonProps {
  originalUrl: string;
  resultUrl: string;
  status: "idle" | "processing" | "ready" | "error";
  progress: number;
  stageText: string;
}

export function BackgroundComparison({
  originalUrl,
  resultUrl,
  status,
  progress,
  stageText,
}: BackgroundComparisonProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="border-line-light bg-base-primary flex flex-col overflow-hidden rounded-lg border">
        <span className="border-line-light text-ink-secondary border-b px-3 py-2 text-xs font-medium">
          Sebelum (Asli)
        </span>
        <div className="flex aspect-square items-center justify-center p-3">
          {originalUrl && <img src={originalUrl} alt="Gambar asli" className="max-h-full max-w-full object-contain" />}
        </div>
      </div>

      <div className="border-line-light bg-base-primary flex flex-col overflow-hidden rounded-lg border">
        <span className="border-line-light text-ink-secondary border-b px-3 py-2 text-xs font-medium">
          Sesudah (Tanpa Background)
        </span>
        <div
          className="flex aspect-square items-center justify-center p-3"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
            backgroundSize: "16px 16px",
            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
          }}
        >
          {status === "processing" && (
            <div
              role="status"
              className="bg-base-primary/95 w-full max-w-60 space-y-2 rounded-lg border p-3 text-center shadow-xs"
            >
              <p className="text-ink-primary text-xs font-medium">{stageText || "Menghapus background…"}</p>
              <div className="bg-base-secondary h-2 w-full overflow-hidden rounded-full">
                <div
                  className="bg-action-primary h-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          {status === "error" && (
            <p role="alert" className="bg-base-primary/90 rounded-md px-3 py-2 text-xs text-red-600 shadow-xs">
              Gagal memproses gambar.
            </p>
          )}
          {status === "ready" && resultUrl && (
            <img src={resultUrl} alt="Hasil tanpa background" className="max-h-full max-w-full object-contain" />
          )}
        </div>
      </div>
    </div>
  );
}
