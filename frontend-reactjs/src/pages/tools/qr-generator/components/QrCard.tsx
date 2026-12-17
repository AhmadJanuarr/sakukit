import type { ReactNode } from "react";

interface QrCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function QrCard({ title, subtitle, children }: QrCardProps) {
  return (
    <div className="border-line-strong bg-base-secondary shadow-card w-full min-w-0 overflow-hidden rounded-xl border">
      <header className="border-line-strong flex flex-col gap-2 border-b px-5 py-4">
        <h1 className="text-sm font-semibold">{title}</h1>
        {subtitle && <p className="text-ink-secondary text-xs">{subtitle}</p>}
      </header>
      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_320px]">{children}</div>
    </div>
  );
}
