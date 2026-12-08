import { invoke } from "@tauri-apps/api/core";
import type { AppInfo, Media, MediaSource } from "./types";

/**
 * True when running inside the Tauri webview. Browser `npm run dev` uses the
 * local fallbacks below so the UI is fully clickable without a phone.
 */
export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function getAppInfo(): Promise<AppInfo> {
  if (!isTauri) {
    return { name: "Instagram Rip", version: "0.1.0", platform: "web preview" };
  }
  try {
    return await invoke<AppInfo>("app_info");
  } catch {
    return { name: "Instagram Rip", version: "0.1.0", platform: "unknown" };
  }
}

interface LocalRule {
  label: string;
  host: string;
  path?: string;
}

/** Mirrors `BUILTIN_RULES` in `crates/ig-core/src/adblock.rs`. */
const LOCAL_RULES: LocalRule[] = [
  { label: "ads", host: "ads.instagram.com" },
  { label: "ads", host: "instagram.com", path: "/ads/" },
  { label: "sponsored", host: "instagram.com", path: "/sponsored/" },
  { label: "tracking", host: "graph.facebook.com", path: "/tr" },
  { label: "tracking", host: "connect.facebook.net" },
  { label: "tracking", host: "facebook.com", path: "/tr/" },
];

function localAdblockReason(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();
  const match = LOCAL_RULES.find(
    (rule) =>
      (host === rule.host || host.endsWith(`.${rule.host}`)) &&
      path.includes(rule.path ?? ""),
  );
  return match?.label ?? null;
}

/** Asks the Rust core; falls back to the mirrored rules in the browser. */
export async function adblockReason(url: string): Promise<string | null> {
  if (isTauri) {
    try {
      return (await invoke<string | null>("adblock_reason", { url })) ?? null;
    } catch {
      /* fall through to the local copy */
    }
  }
  return localAdblockReason(url);
}

export function bestSource(media: Media): MediaSource | null {
  const candidates = media.sources.filter(
    (source) => !source.hasWatermark && !source.isAudio,
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((best, source) =>
    source.width * source.height > best.width * best.height ? source : best,
  );
}

export interface ResolvedDownload {
  url: string;
  width: number;
  height: number;
}

export async function resolveDownload(
  media: Media,
): Promise<ResolvedDownload | null> {
  const best = bestSource(media);
  if (isTauri) {
    try {
      const url = await invoke<string>("download_source", { media });
      return best ? { url, width: best.width, height: best.height } : null;
    } catch {
      /* fall through so the preview keeps working */
    }
  }
  return best ? { url: best.url, width: best.width, height: best.height } : null;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
