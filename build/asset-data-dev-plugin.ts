import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

/** Workers Caching config for production deploys: the default gateway Worker
 * runs without cache so it can compute cache keys and pass private/auth traffic
 * through, while the CachedPage entrypoint sits behind Cloudflare's tiered cache. */
export const WORKER_CACHING_EXPORTS = {
  default: { type: "worker", cache: { enabled: false } },
  CachedPage: { type: "worker", cache: { enabled: true } },
} as const;

export function applyWorkerCachingExports(wranglerConfigPath: string): boolean {
  if (!existsSync(wranglerConfigPath)) return false;
  const config = JSON.parse(readFileSync(wranglerConfigPath, "utf8")) as Record<string, unknown>;
  // @cloudflare/vite-plugin 1.37 emits legacy_env, which Wrangler 4.153+ rejects.
  delete config.legacy_env;
  const existing =
    config.exports && typeof config.exports === "object"
      ? (config.exports as Record<string, unknown>)
      : {};
  config.exports = { ...existing, ...WORKER_CACHING_EXPORTS };
  writeFileSync(wranglerConfigPath, JSON.stringify(config));
  return true;
}

/** Ensures the generated production dist/server/wrangler.json always carries
 * Workers Caching exports even when @cloudflare/vite-plugin strips unknown keys. */
export function workerCachingExports(): Plugin {
  let root = process.cwd();
  return {
    name: "collegestat:worker-caching-exports",
    apply: "build",
    configResolved(resolved) {
      root = resolved.root;
    },
    closeBundle() {
      applyWorkerCachingExports(resolve(root, "dist/server/wrangler.json"));
    },
  };
}

/** server/asset-data-dev.ts globs every file under data/ for the dev server.
 * In a production build that glob would bundle ~300 MB into the Worker, so the
 * module is replaced with an empty one; datasets are published as static assets. */
export function assetDataDevStub(): Plugin {
  return {
    name: "collegestat:asset-data-dev-stub",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (/\/server\/asset-data-dev\.ts(?:\?|$)/.test(id)) return "export const devFiles = {};";
    },
  };
}

/** Client components fetch these datasets lazily, in the browser only. The SSR
 * pass bundles every dynamic import it can see, which would put ~350 KB of
 * data into the Worker for code that never runs there. Empty in the SSR
 * environment only; the RSC (server) and browser builds keep the real files. */
const BROWSER_ONLY_DATA = [
  "/data/published/auto-logos.json",
  "/data/published/ipeds-admissions-2023.json",
  "/data/published/ipeds-fees-2023.json",
];
export function ssrBrowserOnlyDataStub(): Plugin {
  return {
    name: "collegestat:ssr-browser-only-data-stub",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (this.environment?.name === "ssr" && BROWSER_ONLY_DATA.some((file) => id.endsWith(file))) return "{}";
    },
  };
}

/** On a fresh Worker the framework loads every client component of the whole
 * app before it renders the first page. React loads the ones a page uses by
 * itself, so skip that. Fails the build if a vinext update changes the line. */
const PRELOAD_ALL = "await clientReferencePreloader.preload();";
export function skipClientPreload(): Plugin {
  return {
    name: "collegestat:skip-client-preload",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (!/\/vinext\/dist\/server\/app-ssr-entry\.js(?:\?|$)/.test(id)) return;
      if (!code.includes(PRELOAD_ALL)) this.error("vinext changed its client preload; review skipClientPreload");
      return { code: code.replace(PRELOAD_ALL, ""), map: null };
    },
  };
}
