// Writes public/robots.txt, public/sitemap.xml (index) and public/sitemaps/*.xml:
// static pages, multilingual student guides (/guides, /uz, /ru + translated articles),
// every published scholarship and chunked university files.
// Run with tsx (npm run sitemap). Runs before every build; set SITE_URL or NEXT_PUBLIC_SITE_URL for the real domain.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { robotsTxt } from "../lib/seo/crawlers.mjs";
import { buildSitemaps } from "../lib/seo/sitemap.mjs";
import { SEARCH_GUIDES } from "../lib/seo/search-guides.ts";

const root = new URL("../", import.meta.url);
const site = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://collegestat.xyz").replace(/\/+$/, "");
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const universities = read("data/published/global-directory.json")
  .filter((u) => /^[a-z0-9-]{1,160}$/.test(u.slug))
  .map((u) => ({ slug: u.slug, lastmod: u.identity_retrieved_at }));

// Same merge the site uses (published + researched + reviewed), so every scholarship page is listed.
const { mergeScholarships } = await import("../lib/scholarships-data.ts");
const reviewedPath = new URL("data/review/scholarships-nov14.json", root);
const reviewed = existsSync(reviewedPath) ? read("data/review/scholarships-nov14.json") : [];
const scholarships = mergeScholarships(
  [read("data/published/scholarships-current.json"), read("data/published/scholarships-researched.json").records],
  Array.isArray(reviewed) ? reviewed : (reviewed.records ?? []),
)
  .filter((s) => /^[a-z0-9-]{1,160}$/.test(s.slug))
  .map((s) => ({ slug: s.slug, lastmod: s.checkedAt }));

// Approved own guides + which have native Uzbek/Russian translations.
const articlesDir = new URL("data/review/articles-nov14/", root);
const i18nDir = (loc) => new URL(`data/review/articles-i18n/${loc}/`, root);
const hasTranslation = (loc, slug) => {
  const file = new URL(`${slug}.json`, i18nDir(loc));
  if (!existsSync(file)) return false;
  const d = JSON.parse(readFileSync(file, "utf8"));
  return Boolean(typeof d.title === "string" && d.title.trim() && typeof d.body === "string" && d.body.trim());
};
const articles = existsSync(articlesDir)
  ? readdirSync(articlesDir)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .map((f) => read(`data/review/articles-nov14/${f}`))
      .filter((a) => a.status === "approved" && /^[a-z0-9-]{1,160}$/.test(a.slug || ""))
      .map((a) => ({
        slug: a.slug,
        lastmod: a.updated_at || a.checked_at,
        locales: ["uz", "ru"].filter((loc) => hasTranslation(loc, a.slug)),
      }))
  : [];

const guideSlugs = SEARCH_GUIDES.map((g) => g.slug);

const files = buildSitemaps({
  site,
  today: new Date().toISOString().slice(0, 10),
  universities,
  scholarships,
  guideSlugs,
  articles,
  articlesCheckedAt: read("data/published/external-articles-oct15.json").checkedAt,
});
rmSync(new URL("public/sitemaps/", root), { recursive: true, force: true });
for (const [name, xml] of Object.entries(files)) {
  const target = new URL("public/" + name, root);
  mkdirSync(dirname(target.pathname), { recursive: true });
  writeFileSync(target, xml);
}
writeFileSync(new URL("public/robots.txt", root), robotsTxt(site));
console.log(
  `sitemap: ${universities.length} universities, ${scholarships.length} scholarships, ${guideSlugs.length} search guides, ${articles.length} articles (with uz/ru) → ${site}`,
);
