import fs from "node:fs";
import path from "node:path";

export function getCookiePath(platform: "youtube" | "instagram"): string {
  const fileName = platform === "youtube" ? "youtube_cookies.txt" : "ig-cookies.txt";
  const resolved = path.resolve(process.cwd(), fileName);
  return fs.existsSync(resolved) ? resolved : "";
}
