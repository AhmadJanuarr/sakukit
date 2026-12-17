import type { SplitConfig, SplitGroup, SplitPlanResult } from "../types";

export const createDefaultConfig = (): SplitConfig => ({
  selectedPages: [],
  mergeSelectedPages: true,
});

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

export function buildSplitPlan(config: SplitConfig, totalPages: number): SplitPlanResult {
  if (totalPages < 1) return fail("PDF belum siap diproses");

  const pages = [...new Set(config.selectedPages)]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  if (pages.length === 0) return fail("Pilih minimal satu halaman");

  if (config.mergeSelectedPages) {
    return { ok: true, groups: [{ label: "terpilih", pages }] };
  }

  const groups: SplitGroup[] = pages.map((page) => ({ label: `${page}`, pages: [page] }));
  return { ok: true, groups };
}

export function getCoveredPages(config: SplitConfig): Set<number> {
  return new Set(config.selectedPages);
}
