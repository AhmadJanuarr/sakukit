import { type ListToolsProps, TOOLS_CATALOG } from "@/constants/tools-catalog";
import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/class-names";
import { useMemo, useState } from "react";
import { LuClock3, LuSearch } from "react-icons/lu";
import { Link } from "react-router-dom";

const ALL_CATEGORIES = "all";
const categories = [ALL_CATEGORIES, ...new Set(TOOLS_CATALOG.map((tool) => tool.category))];

function matchesSearch(tool: ListToolsProps, query: string) {
  return [tool.title, tool.description, tool.category].join(" ").toLocaleLowerCase("id").includes(query);
}

function ToolCard({ tool }: { tool: ListToolsProps }) {
  let statusLabel = "Segera Hadir";
  if (tool.isActive) {
    statusLabel = "Tersedia";
  }

  const cardClassName = cn(
    "tool-card group flex h-full min-h-28 flex-col gap-1.5 p-3",
    tool.isActive
      ? "focus-visible:outline-ink-accent focus-visible:outline-2 focus-visible:outline-offset-2"
      : "text-ink-secondary bg-yellow-50/60",
  );
  const content = (
    <>
      <div className="text-ink-secondary flex flex-wrap items-center justify-between text-xs">
        <span>{tool.category}</span>
        <span
          className={cn(
            "bg-base-accent inline-flex items-center gap-1 rounded-xl border border-transparent px-1 py-1",
            tool.isActive && "text-ink-accent",
          )}
        >
          {!tool.isActive && <LuClock3 aria-hidden="true" className="size-3" />}
          {statusLabel}
        </span>
      </div>
      <p
        className={cn(
          "text-ink-accent font-heading text-md tracking-wide",
          tool.isActive && "group-hover:text-ink-accent",
        )}
        title={tool.title}
      >
        {tool.title}
      </p>
      <p className="text-ink-secondary text-xs leading-5">{tool.description}</p>
    </>
  );

  return (
    <li className="min-w-0">
      {tool.isActive ? (
        <Link to={tool.href || "#"} className={cardClassName}>
          {content}
        </Link>
      ) : (
        <article aria-disabled="true" className={cardClassName}>
          {content}
        </article>
      )}
    </li>
  );
}

export default function AllToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const hasFilters = Boolean(searchQuery) || selectedCategory !== ALL_CATEGORIES;

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("id");
    return TOOLS_CATALOG.filter(
      (tool) =>
        tool.href &&
        (selectedCategory === ALL_CATEGORIES || tool.category === selectedCategory) &&
        matchesSearch(tool, query),
    ).sort((a, b) => Number(b.isActive) - Number(a.isActive));
  }, [selectedCategory, searchQuery]);
  function resetFilters() {
    setSearchQuery("");
    setSelectedCategory(ALL_CATEGORIES);
  }

  return (
    <section className="text-ink-primary h-full w-full" aria-label="Katalog alat">
      <div className="border-line-strong space-y-3 border-b p-3 sm:p-4">
        <form role="search" aria-label="Cari alat" className="flex gap-2" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="tool-search" className="sr-only">
            Cari alat berdasarkan nama, deskripsi, atau kategori
          </label>
          <div className="relative min-w-0 flex-1">
            <LuSearch
              aria-hidden="true"
              className="text-ink-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <input
              id="tool-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Cari di antara ${TOOLS_CATALOG.length} alat...`}
              aria-controls="tool-results"
              aria-describedby="tool-results-count"
              className="border-line-strong bg-base-secondary text-ink-primary placeholder:text-ink-secondary/80 focus-visible:outline-ink-accent h-full w-full rounded-sm border pr-3 pl-9 text-sm shadow-xs placeholder:italic focus-visible:outline-2 focus-visible:outline-offset-2"
            />
          </div>
          <Button variant="secondary" type="submit">
            Mencari
          </Button>
        </form>
        <div
          role="group"
          aria-label="Filter kategori"
          className="flex gap-1 overflow-auto px-3 pb-4 sm:-mx-4 sm:px-4 md:overflow-hidden lg:pb-0"
        >
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category === ALL_CATEGORIES ? "Semua Alat" : category}
            </Button>
          ))}
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
          <p
            id="tool-results-count"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-ink-secondary text-xs"
          >
            {filteredTools.length} alat ditemukan
          </p>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={resetFilters}
              className="text-ink-secondary h-11 rounded-sm font-mono text-xs sm:h-8"
            >
              Reset filter
            </Button>
          )}
        </div>

        <div id="tool-results">
          {filteredTools.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </ul>
          ) : (
            <div className="border-line-light bg-base-secondary rounded-sm border border-dashed px-4 py-12 text-center">
              <h2 className="font-mono text-sm font-medium">Tidak ada alat yang ditemukan</h2>
              <p className="text-ink-secondary mt-2 text-xs">
                Coba kata kunci lain atau reset filter untuk melihat semua alat.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
