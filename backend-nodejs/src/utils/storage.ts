import fs from "node:fs/promises";
import path from "node:path";

export async function ensureStorageDirs(dirs: string[]): Promise<void> {
  for (const dir of dirs) {
    if (!dir) continue;
    await fs.mkdir(dir, { recursive: true });
  }
}

export function sanitizeFilename(originalName: string): string {
  const base = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base || "file"}`;
}
