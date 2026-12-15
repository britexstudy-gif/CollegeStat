import { WorkerEntrypoint } from "cloudflare:workers";
import handler from "vinext/server/fetch-handler";
import {
  canonicalRouterRequest,
  edgeCachePolicy,
  edgeHints,
  edgeLifetime,
  routerMode,
  type EdgeHint,
  type EdgePolicy,
} from "../server/edge-cache";
import { retiredLanguageRedirect } from "../lib/i18n/translate-languages";
import { blockedCrawler } from "../lib/seo/crawlers.mjs";

/** Production Worker, in two parts:
 *
 * - The default export is a small gateway that runs on every request. For a
 *   public, user-independent page or API (server/edge-cache.ts decides which)
 *   it works out the cache key and asks the CachedPage entrypoint through ctx.exports.
 * - CachedPage renders the page. Workers Caching sits in front of it (see
 *   "exports" in vite.config.ts): a hit is served by Cloudflare's tiered cache
 *   without running it, so a hit costs no CPU beyond the gateway.
 *
 * Everything else (account, auth, admin, POST) goes straight to the app. */

type Handler = {
  fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response>;
};
const app = handler as unknown as Handler;
// A new deployment ships new hashed scripts; never serve HTML from an older one.
const BUILD = process.env.COLLEGESTAT_BUILD_STAMP || "dev";
// Sent to browsers for cached pages. Router headers select an RSC payload
// instead of HTML.
const PAGE_VARY =
  "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch, Next-Url, X-Vinext-Interception-Context, X-Vinext-Mounted-Slots, X-Vinext-Rsc-Render-Mode";
const POLICY_KIND = "x-collegestat-edge-kind";

type CachedExports = {
  CachedPage?: { fetch(request: Request, init?: RequestInit): Promise<Response> };
};

export function buildCachedPageUrl(sharedUrl: string, policyKeyUrl: string): URL {
  const url = new URL(sharedUrl);
  const key = new URL(policyKeyUrl);
  const build = key.searchParams.get("__build");
  const router = key.searchParams.get("__router");
  if (build) url.searchParams.set("__build", build);
  if (router) url.searchParams.set("__router", router);
  return url;
}

export function stripInternalCacheParams(requestUrl: string): URL {
  const url = new URL(requestUrl);
  url.searchParams.delete("__build");
  url.searchParams.delete("__router");
  return url;
}

/** Renders a public page once per cache key. Its response carries
 * Cloudflare-CDN-Cache-Control for the edge (stripped before it reaches the
 * browser) and a short Cache-Control for the browser. */
export class CachedPage extends WorkerEntrypoint {
  async fetch(request: Request): Promise<Response> {
    const kind = request.headers.get(POLICY_KIND) === "api" ? "api" : "page";
    const headers = new Headers(request.headers);
    headers.delete(POLICY_KIND);
    const innerUrl = stripInternalCacheParams(request.url);
    const inner = new Request(innerUrl, { method: request.method, headers });
    const policy: EdgePolicy = { key: "", kind };
    const hint: EdgeHint = { skip: false, fallback: false };
    const response = await edgeHints.run(hint, () =>
      app.fetch(inner, this.env, this.ctx),
    );
    if (response.status !== 200 || !response.body) return noStore(response);
    // The lifetime is decided after the whole body has rendered: an error
    // reported while streaming (instrumentation.ts) keeps it out of the cache.
    const body = await response.arrayBuffer();
    const lifetime = edgeLifetime(policy, response, hint);
    const out = new Response(body, response);
    if (!lifetime) return noStore(out);
    out.headers.set(
      "Cloudflare-CDN-Cache-Control",
      `public, max-age=${lifetime.fresh}, stale-while-revalidate=${lifetime.stale}`,
    );
    if (kind === "page") out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    // Seconds this render is shared fresh; a short one means the bundled
    // fallback was used (scripts/warm-cache.mjs re-requests those).
    out.headers.set("X-Edge-Ttl", String(lifetime.fresh));
    out.headers.set("X-Edge-Build", BUILD);
    // The key already holds everything the response depends on; a Vary on
    // Cookie would split the cache per visitor.
    out.headers.delete("Vary");
    return out;
  }
}

function noStore(response: Response) {
  const out = new Response(response.body, response);
  out.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  out.headers.set("Cache-Control", "private, no-store, must-revalidate");
  return out;
}

const worker = {
  ...(handler as object),
  async fetch(request: Request, env: unknown, ctx: ExecutionContext) {
    // Reject known CPU-burning SEO/scraper crawlers before any page render;
    // still let them read /robots.txt so they see Disallow: /.
    const bot = blockedCrawler(request);
    if (bot && new URL(request.url).pathname !== "/robots.txt") {
      return new Response("Forbidden", {
        status: 403,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
          "X-Robots-Tag": "noindex",
        },
      });
    }
    const moved = retiredLanguageRedirect(request);
    if (moved) return moved;
    const policy = edgeCachePolicy(request, BUILD);
    const cached = (ctx as unknown as { exports?: CachedExports }).exports
      ?.CachedPage;
    if (!policy || BUILD === "dev" || !cached)
      return app.fetch(request, env, ctx);
    const mode = policy.kind === "page" ? routerMode(request) : null;
    const shared = mode ? await canonicalRouterRequest(request, mode) : request;
    const headers = new Headers(shared.headers);
    headers.set(POLICY_KIND, policy.kind);
    // Workers Caching keys ctx.exports.CachedPage by the request URL itself
    // (cf.cacheKey is ignored on non-Enterprise plans), so carry __build and
    // __router on the internal URL and strip them inside CachedPage.
    const cacheUrl = buildCachedPageUrl(shared.url, policy.key);
    const response = await cached.fetch(new Request(cacheUrl, { headers }));
    // A redirect's address carries a hash of the visitor's own router headers.
    if (mode && response.status >= 300 && response.status < 400)
      return app.fetch(request, env, ctx);
    const out = new Response(response.body, response);
    out.headers.set("X-Edge-Cache", response.headers.get("cf-cache-status") || "MISS");
    if (policy.kind === "page" && response.status === 200)
      out.headers.set("Vary", PAGE_VARY);
    return out;
  },
};

export default worker;
