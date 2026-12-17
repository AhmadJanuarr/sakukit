interface PaletteCssExportProps {
  cssCode: string;
  onCopyCss: () => void;
}

export function PaletteCssExport({ cssCode, onCopyCss }: PaletteCssExportProps) {
  return (
    <div className="border-line-strong flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5">
      <code className="text-ink-secondary min-w-0 flex-1 truncate font-mono text-xs">{cssCode.replace(/\n/g, " ")}</code>
      <button
        type="button"
        onClick={onCopyCss}
        className="border-line-light bg-base-primary text-ink-primary hover:bg-base-secondary cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium"
      >
        Salin CSS Variables
      </button>
    </div>
  );
}
