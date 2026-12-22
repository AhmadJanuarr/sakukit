import { getRecommendedTools } from "@/shared/utils/tool-catalog";
import { IconType } from "react-icons";
import { LuArrowUpRight } from "react-icons/lu";
import { PiArrowUpRight } from "react-icons/pi";
import { Link } from "react-router-dom";
import { cn } from "../utils/class-names";
import { buttonVariants } from "./ui/Button";

interface RecommendedToolsProps {
  currentPath: string;
  isVisible?: boolean;
}

interface CardRecommendedToolsProps {
  tool: {
    title: string;
    href?: string;
    icon?: IconType;
  };
}

const CardRecommendedTools = ({ tool }: CardRecommendedToolsProps) => {
  if (!tool.href) return null;
  const Icon = tool.icon;
  return (
    <Link key={tool.href} to={tool.href} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
      <div className="flex w-full min-w-0 items-center gap-3.5">
        <div>{Icon && <Icon aria-hidden="true" />}</div>
        <div className="min-w-0">
          <span>{tool.title}</span>
        </div>
      </div>
      <PiArrowUpRight className="shrink-0 transition-colors duration-200" aria-hidden="true" />
    </Link>
  );
};

export const RecommendedTools = ({ currentPath, isVisible = true }: RecommendedToolsProps) => {
  if (!isVisible) return null;
  const recomendedTools = getRecommendedTools(currentPath);

  return (
    <section className="border-line-strong p relative border-t py-6">
      <span
        aria-hidden="true"
        className="border-line-strong bg-base-primary pointer-events-none absolute -top-2 left-0 size-2 -translate-x-1/2 translate-y-1/2 rounded-full border"
      />
      <span
        aria-hidden="true"
        className="border-line-strong bg-base-primary pointer-events-none absolute -top-2 right-0 size-2 translate-x-1/2 translate-y-1/2 rounded-full border"
      />
      <div className="mb-5 flex items-center justify-between">
        <div className="flex flex-col">
          <h2 className="text-lg lg:text-2xl">Rekomendasi toolkits</h2>
          <p className="text-ink-secondary mt-2 text-xs">Alat yang mungkin Anda butuhkan</p>
        </div>
        <Link
          to={"/tools"}
          id="recommended-tools-title"
          className={cn(
            buttonVariants({
              variant: "link",
              size: "sm",
            }),
          )}
        >
          <span>Lihat Semua</span>
          <LuArrowUpRight className="hidden size-4 shrink-0 -translate-x-1 translate-y-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 lg:block" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {recomendedTools.map((tool) => {
          return <CardRecommendedTools key={tool.href} tool={tool} />;
        })}
      </div>
    </section>
  );
};
