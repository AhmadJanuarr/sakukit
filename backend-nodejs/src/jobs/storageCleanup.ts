import fs from "node:fs/promises";
import path from "node:path";

async function cleanDirectory(dir: string, maxAgeMs: number): Promise<void> {
  if (!dir) return;
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  const now = Date.now();
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await cleanDirectory(fullPath, maxAgeMs);
      continue;
    }
    try {
      const stat = await fs.stat(fullPath);
      if (now - stat.mtimeMs > maxAgeMs) {
        await fs.rm(fullPath, { force: true });
      }
    } catch {
      console.error(`Failed to clean up file: ${fullPath}`);
    }
  }
}

export function startStorageCleanup(
  dirs: string[],
  intervalMs: number,
  maxAgeMs: number,
): NodeJS.Timeout {
  const timer = setInterval(() => {
    void Promise.all(dirs.map((dir) => cleanDirectory(dir, maxAgeMs)));
  }, intervalMs);

  timer.unref();
  return timer;
}
