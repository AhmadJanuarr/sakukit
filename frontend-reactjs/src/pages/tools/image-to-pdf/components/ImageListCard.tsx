import { Button } from "@/shared/components/ui/Button";
import type { ReactNode } from "react";

interface ImageListCardProps {
  count: number;
  isProcessing: boolean;
  onClearAll: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function ImageListCard({ count, isProcessing, onClearAll, children, footer }: ImageListCardProps) {
  return (
    <section className="flex flex-1 flex-col justify-between pt-6">
      <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
        <header className="border-line-strong flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 text-xs">
          <p className="font-medium">{count} gambar dipilih</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            disabled={isProcessing}
            className="text-ink-danger"
          >
            Hapus semua
          </Button>
        </header>

        <ul className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4">{children}</ul>

        {footer}
      </div>
    </section>
  );
}
