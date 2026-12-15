import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { applyWorkerCachingExports, WORKER_CACHING_EXPORTS } from "../build/asset-data-dev-plugin";
import { canonicalRouterRequest, edgeCachePolicy, routerMode } from "../server/edge-cache";

const page = "https://collegestat.xyz/rankings";
const click = (from: string, rsc: string, extra: Record<string, string> = {}) =>
  new Request(page + "?_rsc=" + rsc, {
    headers: { RSC: "1", "Next-Url": from, "Next-Router-State-Tree": encodeURIComponent(from), ...extra },
  });
const key = (r: Request) => edgeCachePolicy(r, "b")?.key;
const prefetch = { "Next-Router-Prefetch": "1", "Next-Router-Segment-Prefetch": "1" };

test("a click-through shares one entry whichever page it started from", () => {
  assert.equal(key(click("/", "aaa")), key(click("/universities", "bbb")));
  assert.notEqual(key(click("/", "aaa")), key(new Request(page)));
  const shell = { ...prefetch, "X-Vinext-Rsc-Render-Mode": "prefetch-loading-shell" };
  assert.equal(key(click("/", "a", shell)), key(click("/about", "b", shell)));
  assert.notEqual(key(click("/", "a", shell)), key(click("/", "a", prefetch)));
});

test("a prefetch whose mode depends on the current page keeps its own entry", () => {
  const one = click("/", "a", { "Next-Router-Prefetch": "1" });
  assert.equal(routerMode(one), null);
  assert.notEqual(key(one), key(click("/about", "a", { "Next-Router-Prefetch": "1" })));
});

test("page filters stay in the key", () => {
  const at = (q: string) => key(new Request("https://collegestat.xyz/universities?" + q, { headers: { RSC: "1" } }));
  assert.notEqual(at("country=US&_rsc=a"), at("country=UZ&_rsc=a"));
  assert.equal(at("country=US&_rsc=a"), at("country=US&_rsc=b"));
});

test("vinext accepts the canonical request", async () => {
  const file = new URL("../node_modules/vinext/dist/server/app-rsc-cache-busting.js", import.meta.url).href;
  const { resolveInvalidRscCacheBustingRequest: invalid } = await import(file);
  for (const mode of ["navigation", "prefetch-empty", "prefetch-dynamic-shell", "prefetch-loading-shell"]) {
    const request = await canonicalRouterRequest(click("/", "x", prefetch), mode);
    assert.equal(request.headers.get("next-url"), null);
    assert.equal(await invalid({ isRscRequest: true, request }), null, mode);
  }
});

test("the app has no parallel slots or intercepting routes", () => {
  const dirs = readdirSync(new URL("../app", import.meta.url), { recursive: true, withFileTypes: true });
  assert.deepEqual(dirs.filter((d) => d.isDirectory() && /^(@|\(\.)/.test(d.name)).map((d) => d.name), []);
});

test("multilingual SEO hubs, search guides and localized articles are edge-cached", () => {
  for (const path of [
    "/guides",
    "/guides/scholarships-for-uzbek-students",
    "/uz",
    "/uz/guides/study-in-korea",
    "/uz/articles/sat-central-asia",
    "/ru",
    "/ru/guides/universities-under-5000",
    "/ru/articles/germany-studienkolleg",
  ]) {
    const policy = edgeCachePolicy(new Request("https://collegestat.xyz" + path), "b1");
    assert.equal(policy?.kind, "page", path);
  }
});

test("applyWorkerCachingExports writes CachedPage Workers Caching exports into wrangler.json", () => {
  const dir = mkdtempSync(join(tmpdir(), "cs-wrangler-"));
  try {
    const file = join(dir, "wrangler.json");
    writeFileSync(file, JSON.stringify({ name: "collegestat", legacy_env: true }));
    assert.equal(applyWorkerCachingExports(file), true);
    const updated = JSON.parse(readFileSync(file, "utf8"));
    assert.deepEqual(updated.exports, WORKER_CACHING_EXPORTS);
    assert.equal("legacy_env" in updated, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
