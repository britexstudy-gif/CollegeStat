/** Server-rendered Uzbek and Russian translations for our approved guides.
 * Loaded only by the dedicated /uz and /ru routes (plus sitemap generation)
 * so English pages stay lean while Google Search can index native Uzbek and
 * Russian guides at their own canonical URLs. */
import { listedArticles, getArticle } from "@/lib/articles-load";
import { translationTable, type ArticleText } from "@/lib/articles-i18n";
import type { Article } from "@/lib/articles-data";

export type SeoLocale = "en" | "uz" | "ru";
export type NativeSeoLocale = "uz" | "ru";

const vite = !!(import.meta as { env?: unknown }).env;
const rawTranslations: Record<string, unknown> = vite
  ? {
      ...(import.meta.glob("../../data/review/articles-i18n/uz/*.json", {
        eager: true,
        import: "default",
      }) as Record<string, unknown>),
      ...(import.meta.glob("../../data/review/articles-i18n/ru/*.json", {
        eager: true,
        import: "default",
      }) as Record<string, unknown>),
    }
  : {};

const table = translationTable(rawTranslations);

export type LocalizedGuide = Article & {
  seoLocale: NativeSeoLocale;
  translated: boolean;
};

/** Returns the approved guide translated into Uzbek or Russian, or null when
 * no native translation exists for that slug. */
export function getLocalizedGuide(
  locale: NativeSeoLocale,
  slug: string,
  customTable = table,
): LocalizedGuide | null {
  const base = getArticle(slug);
  if (!base || base.kind !== "own") return null;
  const tr: Partial<ArticleText> | undefined = customTable.get(`${locale}/${base.slug}`);
  if (!tr || !tr.title || !tr.body) return null;
  return {
    ...base,
    title: tr.title,
    summary: tr.summary ?? base.summary,
    body: tr.body,
    seoLocale: locale,
    translated: true,
  };
}

/** All approved guides that have a native translation in `locale`. */
export function localizedGuideList(
  locale: NativeSeoLocale,
  customTable = table,
): LocalizedGuide[] {
  const out: LocalizedGuide[] = [];
  for (const a of listedArticles) {
    const loc = getLocalizedGuide(locale, a.slug, customTable);
    if (loc) out.push(loc);
  }
  return out;
}

/** Which native locales (uz/ru) have a real translated page for `slug`. */
export function availableGuideLocales(
  slug: string,
  customTable = table,
): NativeSeoLocale[] {
  const out: NativeSeoLocale[] = [];
  for (const loc of ["uz", "ru"] as const) {
    const tr = customTable.get(`${loc}/${slug}`);
    if (tr?.title && tr?.body) out.push(loc);
  }
  return out;
}
