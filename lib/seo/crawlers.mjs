/** Search and answer-engine crawlers that are explicitly welcome on public pages. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "Googlebot",
];

/** High-volume SEO/scraper crawlers that burn Worker CPU without bringing student traffic.
 * Blocked in both robots.txt and at the Worker edge (403 before rendering). */
export const BLOCKED_CRAWLERS = [
  "SemrushBot",
  "ElevenlabsCrawler",
  "ElevenLabs",
  "AhrefsBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Bytespider",
  "PetalBot",
  "MegaIndex",
  "Barkrowler",
  "Sogou",
  "YisouSpider",
  "Scrapy",
];

const BLOCKED_UA_RE = new RegExp(BLOCKED_CRAWLERS.join("|"), "i");

/** Returns the matched blocked crawler token if the request User-Agent is a
 * wasteful SEO/scraper bot, or null for normal browsers and search/AI engines. */
export function blockedCrawler(request) {
  const ua = request.headers.get("user-agent");
  if (!ua) return null;
  const match = ua.match(BLOCKED_UA_RE);
  return match ? match[0] : null;
}

export const PRIVATE_PATHS = ["/dashboard", "/admin", "/staff", "/api/", "/auth", "/saved", "/profile"];
/** Public machine-readable reads live under /api/ but are meant to be fetched. */
export const PUBLIC_API_PATHS = ["/api/public/"];

export function robotsTxt(site) {
  const rules = [
    ...PUBLIC_API_PATHS.map((p) => `Allow: ${p}`),
    "Allow: /",
    ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
  ];
  const block = (agents) => [...agents.map((a) => `User-agent: ${a}`), ...rules, ""];
  const disallowAll = (agents) => [...agents.map((a) => `User-agent: ${a}`), "Disallow: /", ""];
  return [
    ...block(["*"]),
    ...AI_CRAWLERS.flatMap((a) => block([a])),
    ...disallowAll(BLOCKED_CRAWLERS),
    `Sitemap: ${site}/sitemap.xml`,
    `# Machine-readable overview: ${site}/llms.txt`,
    "",
  ].join("\n");
}
