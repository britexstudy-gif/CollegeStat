/** Detects client errors caused by a tab still referencing hashed JS/CSS chunks
 * from an older deployment, and reloads safely at most once per cooldown window. */
const RELOAD_KEY = "collegestat:stale-deploy-reload";
const COOLDOWN_MS = 30_000;

const STALE_CHUNK_RE =
  /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Failed to load module script/i;

export function errorMessageOf(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === "object" && "message" in value && typeof (value as { message?: unknown }).message === "string") {
    return (value as { message: string }).message;
  }
  return "";
}

export function isStaleDeployError(value: unknown): boolean {
  const msg = errorMessageOf(value);
  return msg.length > 0 && STALE_CHUNK_RE.test(msg);
}

/** Triggers a single clean reload when an open tab hits a stale deploy chunk.
 * Returns true if a reload was initiated, false if skipped due to cooldown. */
export function triggerStaleDeployReload(
  storage: Pick<Storage, "getItem" | "setItem"> | null = typeof window !== "undefined" ? window.sessionStorage : null,
  reload: () => void = () => window.location.reload(),
  now = Date.now(),
): boolean {
  try {
    const prev = Number(storage?.getItem(RELOAD_KEY) || 0);
    if (Number.isFinite(prev) && prev > 0 && now - prev < COOLDOWN_MS) return false;
    storage?.setItem(RELOAD_KEY, String(now));
  } catch {
    // Private browsing or blocked storage: still allow one reload attempt.
  }
  reload();
  return true;
}
