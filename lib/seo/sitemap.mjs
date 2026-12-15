/** Pure sitemap generation shared by scripts/build-sitemap.mjs and the tests.
 * Lists only canonical 200-OK URLs (no retired ?lang=xx redirect URLs).
 * Multi-language guides and translated articles (/guides, /uz, /ru) carry
 * explicit hreflang alternates pointing at their real localized URLs. */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const SITEMAP_CHUNK = 5000;
export const STATIC_PAGES = ["/", "/universities", "/rankings", "/scholarships", "/compare", "/articles", "/support", "/methodology", "/sources", "/about"];
const day = (value, fallback) => (/^\d{4}-\d{2}-\d{2}/.test(value || "") ? value.slice(0, 10) : fallback);

const renderAlternates = (alternates) => {
  if (!alternates || !alternates.length) return "";
  return alternates
    .map(([tag, href]) => `<xhtml:link rel="alternate" hreflang="${tag}" href="${esc(href)}"/>`)
    .join("");
};

const urlset = (entries) => {
  const hasAlternates = entries.some((e) => e[4]?.length);
  const ns = hasAlternates
    ? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"'
    : 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${ns}>\n` +
    entries
      .map(([loc, lastmod, freq, priority, alternates]) =>
        `<url><loc>${esc(loc)}</loc><lastmod>${lastmod}</lastmod><changefreq>${freq}</changefreq><priority>${priority}</priority>${renderAlternates(alternates)}</url>`,
      )
      .join("\n") +
    "\n</urlset>\n"
  );
};

/**
 * universities: {slug, lastmod?}[];
 * scholarships: {slug, lastmod?}[];
 * guideSlugs: string[] (rendered at /guides/<slug>, /uz/guides/<slug>, /ru/guides/<slug>);
 * articles: {slug, lastmod?, locales?: ("uz"|"ru")[]}[];
 * Returns { "sitemaps/x.xml": xml, "sitemap.xml": index }.
 */
export function buildSitemaps({
  site,
  today,
  universities,
  scholarships = [],
  guideSlugs = [],
  articles = [],
  articlesCheckedAt,
}) {
  const out = {};
  const names = [];
  const add = (name, entries) => {
    out["sitemaps/" + name] = urlset(entries);
    names.push(name);
  };
  add("pages.xml", [
    ...STATIC_PAGES.map((p) => [site + p, p === "/articles" ? day(articlesCheckedAt, today) : today, "weekly", p === "/" ? "1.0" : "0.8"]),
  ]);

  const guideEntries = [];
  const hubAlternates = [
    ["en", site + "/guides"],
    ["uz", site + "/uz"],
    ["ru", site + "/ru"],
    ["x-default", site + "/guides"],
  ];
  guideEntries.push([site + "/guides", today, "weekly", "0.85", hubAlternates]);
  guideEntries.push([site + "/uz", today, "weekly", "0.9", hubAlternates]);
  guideEntries.push([site + "/ru", today, "weekly", "0.9", hubAlternates]);

  for (const slug of guideSlugs) {
    const alts = [
      ["en", `${site}/guides/${slug}`],
      ["uz", `${site}/uz/guides/${slug}`],
      ["ru", `${site}/ru/guides/${slug}`],
      ["x-default", `${site}/guides/${slug}`],
    ];
    guideEntries.push([`${site}/guides/${slug}`, today, "weekly", "0.85", alts]);
    guideEntries.push([`${site}/uz/guides/${slug}`, today, "weekly", "0.85", alts]);
    guideEntries.push([`${site}/ru/guides/${slug}`, today, "weekly", "0.85", alts]);
  }

  for (const a of articles) {
    const mod = day(a.lastmod, today);
    const locs = a.locales ?? [];
    const alts = locs.length
      ? [
          ["en", `${site}/articles/${a.slug}`],
          ...locs.map((loc) => [loc, `${site}/${loc}/articles/${a.slug}`]),
          ["x-default", `${site}/articles/${a.slug}`],
        ]
      : undefined;
    guideEntries.push([`${site}/articles/${a.slug}`, mod, "monthly", "0.75", alts]);
    for (const loc of locs) {
      guideEntries.push([`${site}/${loc}/articles/${a.slug}`, mod, "monthly", "0.75", alts]);
    }
  }
  add("guides.xml", guideEntries);

  add(
    "scholarships.xml",
    scholarships.map((s) => [site + "/scholarships/" + s.slug, day(s.lastmod, today), "weekly", "0.75"]),
  );
  for (let i = 0; i < universities.length; i += SITEMAP_CHUNK)
    add(
      `universities-${i / SITEMAP_CHUNK + 1}.xml`,
      universities.slice(i, i + SITEMAP_CHUNK).map((u) => [site + "/university/" + u.slug, day(u.lastmod, today), "monthly", "0.7"]),
    );
  out["sitemap.xml"] =
    '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    names.map((n) => `<sitemap><loc>${esc(site + "/sitemaps/" + n)}</loc><lastmod>${today}</lastmod></sitemap>`).join("\n") +
    "\n</sitemapindex>\n";
  return out;
}
