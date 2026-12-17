export type PageRangeResult = { ok: true; pages: number[] } | { ok: false; error: string };

const RANGE_PATTERN = /^(\d+)(?:\s*-\s*(\d+))?$/;

/** Mengubah "1-3, 5, 8-10" menjadi [1,2,3,5,8,9,10] (1-based, tanpa duplikat). */
export function parsePageRange(input: string, totalPages: number): PageRangeResult {
  const tokens = input
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return { ok: false, error: "Masukkan nomor halaman, contoh: 1-3, 5" };
  }

  const pages: number[] = [];
  const seen = new Set<number>();

  for (const token of tokens) {
    const match = RANGE_PATTERN.exec(token);
    if (!match) {
      return { ok: false, error: `Format "${token}" tidak valid. Contoh: 1-3, 5` };
    }

    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;

    if (start < 1 || end < start) {
      return { ok: false, error: `Rentang "${token}" tidak valid` };
    }
    if (end > totalPages) {
      return { ok: false, error: `Halaman ${end} melebihi jumlah halaman (${totalPages})` };
    }

    for (let page = start; page <= end; page++) {
      if (!seen.has(page)) {
        seen.add(page);
        pages.push(page);
      }
    }
  }

  return { ok: true, pages };
}
