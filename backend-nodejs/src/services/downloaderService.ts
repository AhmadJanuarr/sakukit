import { spawn } from "node:child_process";
import type { FormatOption, InfoResponse } from "../models/downloaderInfo.js";
import { getCookiePath } from "../utils/cookies.js";

interface YtdlpRawFormat {
  format_id?: string;
  ext?: string;
  format_note?: string;
  vcodec?: string;
  acodec?: string;
  filesize?: number | null;
  filesize_approx?: number | null;
}

interface YtdlpRawJson {
  title?: string;
  uploader?: string;
  duration?: number;
  thumbnail?: string;
  formats?: YtdlpRawFormat[];
}

interface CachedInfoEntry {
  info: InfoResponse;
  expiresAt: number;
}

const INFO_CACHE_TTL_MS = 15 * 60 * 1000;
const infoCache = new Map<string, CachedInfoEntry>();

function getCachedInfo(inputUrl: string): InfoResponse | null {
  const entry = infoCache.get(inputUrl);
  if (!entry || Date.now() > entry.expiresAt) {
    infoCache.delete(inputUrl);
    return null;
  }
  return entry.info;
}

function setCachedInfo(inputUrl: string, info: InfoResponse): void {
  const now = Date.now();
  for (const [key, val] of infoCache.entries()) {
    if (now > val.expiresAt) {
      infoCache.delete(key);
    }
  }
  infoCache.set(inputUrl, { info, expiresAt: now + INFO_CACHE_TTL_MS });
}

export function getPlatformFromUrl(inputUrl: string): "youtube" | "tiktok" | "instagram" | "general" {
  try {
    const host = new URL(inputUrl).host.toLowerCase();
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "youtube";
    if (host.includes("tiktok.com")) return "tiktok";
    if (host.includes("instagram.com")) return "instagram";
    return "general";
  } catch {
    return "general";
  }
}

export function getYtdlpExecutable(): string {
  return process.env.YTDLP_PATH?.trim() || "yt-dlp";
}

export function buildYtdlpBaseArgs(platform: "youtube" | "tiktok" | "instagram" | "general"): string[] {
  const args: string[] = ["--force-ipv4"];
  const proxy = process.env.YTDLP_PROXY?.trim();
  if (proxy) {
    args.push("--proxy", proxy);
  }

  if (platform === "youtube") {
    const cookiePath = getCookiePath("youtube");
    if (cookiePath) args.push("--cookies", cookiePath);
    args.push("--js-runtimes", "deno");
    args.push("--extractor-args", "youtube:player_client=android,mweb")
  } else if (platform === "instagram") {
    const cookiePath = getCookiePath("instagram");
    if (cookiePath) args.push("--cookies", cookiePath);
  }

  return args;
}

async function enrichWithOEmbed(
  platform: string,
  inputUrl: string,
  info: InfoResponse,
): Promise<void> {
  let oembedUrl = "";
  if (platform === "youtube") {
    oembedUrl = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(inputUrl)}`;
  } else if (platform === "tiktok") {
    oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(inputUrl)}`;
  } else {
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(oembedUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return;

    const data = (await resp.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    if (!info.title && data.title) info.title = data.title;
    if (!info.author && data.author_name) info.author = data.author_name;
    if (!info.thumbnail && data.thumbnail_url) info.thumbnail = data.thumbnail_url;
  } catch {
    // Abaikan kegagalan oEmbed
  }
}

export async function processGetInfo(
  inputUrl: string,
  signal?: AbortSignal,
): Promise<InfoResponse> {
  const cached = getCachedInfo(inputUrl);
  if (cached) return cached;

  const platform = getPlatformFromUrl(inputUrl);
  if (platform === "tiktok" && inputUrl.includes("/photo/")) {
    throw new Error("Maaf, untuk saat ini format tiktok berupa slide foto belum mendukung");
  }

  const args = [
    ...buildYtdlpBaseArgs(platform),
    "-J",
    "--no-playlist",
    "--no-warnings",
    inputUrl,
  ];

  const rawJson = await new Promise<string>((resolve, reject) => {
    const child = spawn(getYtdlpExecutable(), args, { signal });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", (err) => {
      reject(new Error(`gagal mengambil info video: ${err.message}`));
    });
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`gagal ambil info video (exit ${code}), log: ${stderr}`));
        return;
      }
      resolve(stdout);
    });
  });

  const raw = JSON.parse(rawJson) as YtdlpRawJson;
  const formats: FormatOption[] = [];

  for (const format of raw.formats ?? []) {
    if (format.vcodec === "none" && format.acodec === "none") continue;
    const hasVideo = format.vcodec !== "none";
    const hasAudio = format.acodec !== "none";
    let quality = format.format_note ?? "";
    let finalFilesize = 0;

    if (typeof format.filesize === "number") {
      finalFilesize = Math.trunc(format.filesize);
    } else if (typeof format.filesize_approx === "number") {
      finalFilesize = Math.trunc(format.filesize_approx);
    }

    if (!quality && platform === "tiktok") {
      quality = "original";
    } else if (!hasVideo && hasAudio) {
      quality = "Audio only";
    }

    formats.push({
      format_id: format.format_id ?? "",
      quality,
      mime_type: format.ext ?? "",
      has_video: hasVideo,
      has_audio: hasAudio,
      audio_channels: 0,
      filesize: finalFilesize,
      filesize_approx: null,
    });
  }

  const info: InfoResponse = {
    title: raw.title ?? "",
    author: raw.uploader ?? "",
    thumbnail: raw.thumbnail ?? "",
    duration: `${Math.trunc(raw.duration ?? 0)} detik`,
    formats,
  };

  if (!info.title || !info.author || !info.thumbnail) {
    await enrichWithOEmbed(platform, inputUrl, info);
  }

  setCachedInfo(inputUrl, info);
  return info;
}
