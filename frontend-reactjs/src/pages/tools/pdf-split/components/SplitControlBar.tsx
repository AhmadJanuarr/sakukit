import type { ReactNode } from "react";
import { cn } from "@/shared/utils/class-names";
import type { PdfSplitActions } from "../hooks/usePdfSplit";
import type { SplitConfig, SplitPlanResult } from "../types";
import { Button } from "@/shared/components/ui/Button";

interface SplitControlBarProps {
  config: SplitConfig;
  totalPages: number;
  plan: SplitPlanResult;
  outputName: string;
  isProcessing: boolean;
  actions: PdfSplitActions;
  onSplit: () => void;
}

export function SplitControlBar({
  config,
  totalPages,
  plan,
  outputName,
  isProcessing,
  actions,
  onSplit,
}: SplitControlBarProps) {
  const statusText = plan.ok
    ? plan.groups.length === 1
      ? "Akan menghasilkan 1 file PDF."
      : `Akan menghasilkan ${plan.groups.length} file PDF dalam satu ZIP.`
    : plan.error;

  return (
    <div className="border-line-strong border-t">
      <div className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
          <p className="text-ink-secondary text-xs">
            {config.selectedPages.length} dari {totalPages} halaman dipilih
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={actions.selectAllPages} disabled={isProcessing}>
              Pilih semua
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={actions.clearSelectedPages}
              disabled={isProcessing || config.selectedPages.length === 0}
            >
              Kosongkan
            </Button>
          </div>
        </div>
        <div
          role="radiogroup"
          aria-label="Format hasil pemotongan"
          className="border-line-strong bg-base-secondary/50 grid w-full grid-cols-2 gap-0.5 rounded-sm border p-0.5 sm:ml-auto sm:w-auto sm:min-w-72"
        >
          <OutputModeButton
            active={!config.mergeSelectedPages}
            disabled={isProcessing}
            onClick={() => actions.updateConfig({ mergeSelectedPages: false })}
          >
            Pisah per halaman (ZIP)
          </OutputModeButton>
          <OutputModeButton
            active={config.mergeSelectedPages}
            disabled={isProcessing}
            onClick={() => actions.updateConfig({ mergeSelectedPages: true })}
          >
            Gabung jadi 1 PDF
          </OutputModeButton>
        </div>
      </div>

      <div className="border-line-strong space-y-2.5 border-t px-3 py-3 sm:space-y-2 sm:px-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <label className="text-ink-secondary flex min-w-0 flex-1 items-center gap-2 text-xs sm:order-2">
            <span className="shrink-0">Nama hasil</span>
            <input
              type="text"
              value={outputName}
              disabled={isProcessing}
              onChange={(event) => actions.setOutputName(event.target.value)}
              className="border-line-strong h-10 min-w-0 flex-1 rounded border px-3 py-1.5 text-sm disabled:opacity-50 sm:h-auto"
            />
          </label>
          <div className="flex items-center gap-2 sm:contents">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={actions.clearFile}
              disabled={isProcessing}
              className="h-10 sm:order-1 sm:h-8"
            >
              Hapus file
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onSplit}
              disabled={!plan.ok || isProcessing}
              className="h-10 flex-1 sm:order-3 sm:h-8 sm:flex-initial"
            >
              {isProcessing ? "Memproses…" : "Potong PDF"}
            </Button>
          </div>
        </div>
        <p
          className={cn("text-xs", plan.ok ? "text-ink-secondary" : "text-red-600")}
          role={plan.ok ? undefined : "alert"}
        >
          {statusText}
        </p>
      </div>
    </div>
  );
}

function OutputModeButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative flex h-10 cursor-pointer items-center justify-center rounded-xs border px-2 text-center text-[11px] leading-tight transition-colors sm:h-8 sm:px-4 sm:text-xs",
        "focus-visible:outline-ink-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        active
          ? "border-ink-accent/25 bg-base-accent text-ink-accent"
          : "border-line-light bg-base-secondary text-ink-secondary enabled:hover:bg-base-primary",
      )}
    >
      {children}
    </button>
  );
}
