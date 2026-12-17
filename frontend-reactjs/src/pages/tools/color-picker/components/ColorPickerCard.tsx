import type { ReactNode } from "react";

interface ColorPickerCardProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function ColorPickerCard({
  title,
  subtitle,
  headerActions,
  children,
  footer,
}: ColorPickerCardProps) {
  return (
    <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
      <header className="border-line-strong flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h1 className="text-sm font-semibold">{title}</h1>
          {subtitle && <p className="text-ink-secondary text-xs">{subtitle}</p>}
        </div>
        {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
      </header>

      <div className="grid gap-6 p-5 lg:grid-cols-[300px_minmax(0,1fr)]">{children}</div>

      {footer}
    </div>
  );
}
