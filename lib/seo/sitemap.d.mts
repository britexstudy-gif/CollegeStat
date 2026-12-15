export const SITEMAP_CHUNK: number;
export const STATIC_PAGES: string[];
export function buildSitemaps(input: {
  site: string;
  today: string;
  universities: { slug: string; lastmod?: string | null }[];
  scholarships?: { slug: string; lastmod?: string | null }[];
  guideSlugs?: string[];
  articles?: { slug: string; lastmod?: string | null; locales?: ("uz" | "ru")[] }[];
  articlesCheckedAt?: string | null;
}): Record<string, string>;
