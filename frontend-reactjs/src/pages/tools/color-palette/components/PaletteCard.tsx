import type { ReactNode } from "react";

interface PaletteCardProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function PaletteCard({ title, subtitle, headerActions, children, footer }: PaletteCardProps) {
  return (
    <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
      <header className="border-line-strong flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h1 className="text-sm font-semibold">{title}</h1>
          {subtitle && <p className="text-ink-secondary text-xs">{subtitle}</p>}
        </div>
        {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
      </header>

      <div className="space-y-5 p-5">{children}</div>

      {footer}
    </div>
  );
}
