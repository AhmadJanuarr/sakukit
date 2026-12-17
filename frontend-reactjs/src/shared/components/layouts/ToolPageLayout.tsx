import { getToolByPath } from "@/shared/utils/tool-catalog";
import { ReactNode } from "react";
import { LuFileCog } from "react-icons/lu";
import { useLocation } from "react-router-dom";
import { IconBox } from "../ui/IconBox";

interface ToolPageLayoutProps {
  children: ReactNode;
}

export const ToolPageLayout = ({ children }: ToolPageLayoutProps) => {
  const { pathname } = useLocation();
  const tool = getToolByPath(pathname);

  if (!tool) {
    return (
      <div className="flex min-h-75 w-full items-center justify-center rounded-xl border border-dashed p-8 text-center text-stone-500">
        Tool tidak ditemukan!
      </div>
    );
  }

  const ToolIcon = tool.icon ?? LuFileCog;

  return (
    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col">
        <header className="border-line-strong relative mb-6 flex items-start justify-between gap-3 border-b pb-5 sm:items-center sm:gap-6">
          <span
            aria-hidden="true"
            className="border-line-strong bg-base-primary pointer-events-none absolute bottom-0 left-0 size-2 -translate-x-1/2 translate-y-1/2 rounded-full border"
          />
          <span
            aria-hidden="true"
            className="border-line-strong bg-base-primary pointer-events-none absolute right-0 bottom-0 size-2 translate-x-1/2 translate-y-1/2 rounded-full border"
          />
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <IconBox icon={ToolIcon} palette={tool.palette} />
            <div className="min-w-0 space-y-0.5">
              <h1 className="text-ink-primary text-lg lg:text-2xl">{tool.title}</h1>
              {tool.description && <p className="truncate text-xs xl:text-sm">{tool.description}</p>}
            </div>
          </div>
        </header>
        <main className="flex flex-1 flex-col justify-between">{children}</main>
      </div>
    </div>
  );
};
