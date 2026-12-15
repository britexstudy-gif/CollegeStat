import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { Blocks } from "@/components/college/article-format";
import { parseMarkdown } from "@/lib/articles-data";
import { getArticle, listedArticles } from "@/lib/articles-load";
import { countryName, type University } from "@/lib/domain";
import { filterURL } from "@/lib/research";
import { allScholarships } from "@/lib/scholarships-load";
import type { Scholarship } from "@/lib/scholarships-data";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
} from "@/lib/seo/json-ld";
import {
  availableGuideLocales,
  getLocalizedGuide,
  localizedGuideList,
  type NativeSeoLocale,
  type SeoLocale,
} from "@/lib/seo/localized-articles";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  getSearchGuide,
  guidePath,
  SEARCH_GUIDES,
  searchGuideFilters,
  type SearchGuide,
} from "@/lib/seo/search-guides";
import { absoluteUrl } from "@/lib/seo/site";
import { hostedExplore } from "@/server/hosted-catalogue";
import { skipEdgeCache } from "@/server/edge-cache";
import "./seo-hub.css";

const UI_COPY: Record<
  SeoLocale,
  {
    home: string;
    guidesLabel: string;
    articlesLabel: string;
    universitiesLabel: string;
    scholarshipsLabel: string;
    exploreAllUniversities: string;
    exploreAllScholarships: string;
    relatedGuides: string;
    faqHeading: string;
    sourcesHeading: string;
    hubTitle: string;
    hubDescription: string;
    hubH1: string;
    hubIntro: string;
    hubKicker: string;
    minutesUnit: string;
    readInOtherLang: string;
  }
> = {
  en: {
    home: "Home",
    guidesLabel: "Student guides",
    articlesLabel: "In-depth articles",
    universitiesLabel: "Matching universities",
    scholarshipsLabel: "Verified scholarships",
    exploreAllUniversities: "Browse all matching universities →",
    exploreAllScholarships: "All scholarships →",
    relatedGuides: "Related reading",
    faqHeading: "Frequently asked questions",
    sourcesHeading: "Official sources",
    hubTitle: "Study abroad guides for Central Asian students 2027",
    hubDescription:
      "Search-ready guides on scholarships for Uzbek students, affordable universities under $5,000, Korea GKS, Germany Studienkolleg, US financial aid and UCAS 2027.",
    hubH1: "Study abroad guides & collections (2027)",
    hubIntro:
      "Data-backed country and scholarship guides built from CollegeStat's 14,000-university catalogue and verified scholarship register.",
    hubKicker: "CollegeStat Guides",
    minutesUnit: "min read",
    readInOtherLang: "Language",
  },
  uz: {
    home: "Bosh sahifa",
    guidesLabel: "Yoʻnalishlar va grantlar",
    articlesLabel: "Oʻzbek tilidagi qoʻllanmalar",
    universitiesLabel: "Mos universitetlar",
    scholarshipsLabel: "Tasdiqlangan grantlar",
    exploreAllUniversities: "Barcha mos universitetlarni koʻrish →",
    exploreAllScholarships: "Barcha grantlar →",
    relatedGuides: "Foydali maqolalar",
    faqHeading: "Koʻp soʻraladigan savollar",
    sourcesHeading: "Rasmiy manbalar",
    hubTitle: "Oʻzbekistonlik talabalar uchun xorijda oʻqish: grantlar va universitetlar 2027",
    hubDescription:
      "Oʻzbekistonlik abituriyentlar uchun 2027-yilgi xorijiy grantlar, $5,000 gacha arzon universitetlar, Koreya GKS, Germaniya Studienkolleg, AQSh va Buyuk Britaniya boʻyicha oʻzbekcha qoʻllanmalar.",
    hubH1: "Oʻzbekistonlik talabalar uchun xorijda oʻqish (2027)",
    hubIntro:
      "14 000+ universitet katalogi va rasmiy manbalarga asoslangan oʻzbek tilidagi grantlar, qabul talablari hamda davlatlar boʻyicha toʻliq qoʻllanmalar.",
    hubKicker: "CollegeStat · Oʻzbekcha",
    minutesUnit: "daqiqa",
    readInOtherLang: "Til",
  },
  ru: {
    home: "Главная",
    guidesLabel: "Подборки и направления",
    articlesLabel: "Гайды на русском языке",
    universitiesLabel: "Подходящие университеты",
    scholarshipsLabel: "Проверенные стипендии",
    exploreAllUniversities: "Смотреть все подходящие вузы →",
    exploreAllScholarships: "Все стипендии →",
    relatedGuides: "Полезные гайды",
    faqHeading: "Частые вопросы",
    sourcesHeading: "Официальные источники",
    hubTitle: "Учёба за границей для студентов из Узбекистана и СНГ: гранты и вузы 2027",
    hubDescription:
      "Гранты для студентов из Узбекистана, университеты до $5 000 в год, Южная Корея GKS, Германия Studienkolleg, США и Великобритания — гайды на русском языке.",
    hubH1: "Учёба за границей для студентов из Узбекистана и СНГ (2027)",
    hubIntro:
      "Проверенные подборки университетов, стипендий и подробные русскоязычные гайды по поступлению на бакалавриат в 2027 году.",
    hubKicker: "CollegeStat · Русский",
    minutesUnit: "мин чтения",
    readInOtherLang: "Язык",
  },
};

function LangBar({
  active,
  enHref,
  uzHref,
  ruHref,
}: {
  active: SeoLocale;
  enHref: string;
  uzHref?: string;
  ruHref?: string;
}) {
  return (
    <nav className="sh-langs notranslate" aria-label={UI_COPY[active].readInOtherLang}>
      {active === "en" ? <span className="is-active">English</span> : <Link href={enHref} hrefLang="en">English</Link>}
      {uzHref && (active === "uz" ? <span className="is-active">Oʻzbekcha</span> : <Link href={uzHref} hrefLang="uz">Oʻzbekcha</Link>)}
      {ruHref && (active === "ru" ? <span className="is-active">Русский</span> : <Link href={ruHref} hrefLang="ru">Русский</Link>)}
    </nav>
  );
}

function hubPath(locale: SeoLocale) {
  return locale === "en" ? "/guides" : `/${locale}`;
}

export function hubMetadata(locale: SeoLocale): Metadata {
  const ui = UI_COPY[locale];
  return pageMetadata({
    title: ui.hubTitle,
    description: ui.hubDescription,
    path: hubPath(locale),
    locale,
    alternates: {
      languages: {
        en: absoluteUrl("/guides"),
        uz: absoluteUrl("/uz"),
        ru: absoluteUrl("/ru"),
        "x-default": absoluteUrl("/guides"),
      },
    },
  });
}

export function searchGuideMetadata(locale: SeoLocale, slug: string): Metadata {
  const guide = getSearchGuide(slug);
  if (!guide) return { title: "Guide" };
  const copy = guide.copy[locale];
  return pageMetadata({
    title: copy.title,
    description: copy.description,
    path: guidePath(locale, slug),
    locale,
    alternates: {
      languages: {
        en: absoluteUrl(guidePath("en", slug)),
        uz: absoluteUrl(guidePath("uz", slug)),
        ru: absoluteUrl(guidePath("ru", slug)),
        "x-default": absoluteUrl(guidePath("en", slug)),
      },
    },
  });
}

export function localizedArticleMetadata(locale: NativeSeoLocale, slug: string): Metadata {
  const article = getLocalizedGuide(locale, slug);
  if (!article) return { title: "Article" };
  const available = availableGuideLocales(slug);
  const languages: Record<string, string> = {
    en: absoluteUrl(`/articles/${slug}`),
    "x-default": absoluteUrl(`/articles/${slug}`),
  };
  for (const loc of available) languages[loc] = absoluteUrl(`/${loc}/articles/${slug}`);
  return pageMetadata({
    title: article.title,
    description: article.summary ?? `${article.title} — CollegeStat`,
    path: `/${locale}/articles/${slug}`,
    locale,
    image: { url: `/og/article/${slug}`, alt: article.title, card: true },
    alternates: { languages },
  });
}

function pickScholarships(guide: SearchGuide): Scholarship[] {
  const priority = new Map((guide.priorityScholarships ?? []).map((s, i) => [s, i]));
  const countries = new Set(
    (guide.scholarshipCountries ?? []).flatMap((code) => [code.toUpperCase(), countryName(code).toLowerCase()]),
  );
  const matched = allScholarships.filter((s) => {
    if (priority.has(s.slug)) return true;
    if (countries.size === 0) return s.openToAll || s.eligibleCodes.includes("UZ");
    const c = (s.country || "").trim();
    return Boolean(c && (countries.has(c.toUpperCase()) || countries.has(c.toLowerCase())));
  });
  return matched
    .sort((a, b) => {
      const pa = priority.has(a.slug) ? priority.get(a.slug)! : 999;
      const pb = priority.has(b.slug) ? priority.get(b.slug)! : 999;
      if (pa !== pb) return pa - pb;
      return Number(b.funding === "full") - Number(a.funding === "full");
    })
    .slice(0, 8);
}

async function loadGuideUniversities(guide: SearchGuide): Promise<{ universities: University[]; total: number }> {
  const filters = searchGuideFilters(guide);
  try {
    const res =
      process.env.NEXT_PUBLIC_CATALOGUE_SOURCE === "supabase"
        ? await hostedExplore(filters)
        : await (await import("@/server/explorer")).exploreCatalogue(new URLSearchParams(filterURL(filters)));
    return { universities: res.universities.slice(0, 12), total: res.total };
  } catch {
    skipEdgeCache();
    return { universities: [], total: 0 };
  }
}

function universityQuickMeta(u: University): string {
  const parts: string[] = [];
  const place = [u.city, countryName(u.country_code)].filter(Boolean).join(", ");
  if (place) parts.push(place);
  const qs = u.rankings?.find((r) => r.provider === "qs");
  if (qs?.rank) parts.push(`QS #${qs.rank}`);
  return parts.join(" · ");
}

export function SeoHubPage({ locale }: { locale: SeoLocale }) {
  const ui = UI_COPY[locale];
  const native = locale !== "en";
  const articles = native ? localizedGuideList(locale) : listedArticles;
  const featuredScholarships = allScholarships
    .filter((s) => s.funding === "full" && (s.openToAll || s.eligibleCodes.includes("UZ")))
    .slice(0, 6);

  return (
    <div
      className={`public-page-shell${native ? " notranslate" : ""}`}
      lang={locale}
    >
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: ui.home, path: "/" },
            { name: ui.guidesLabel, path: hubPath(locale) },
          ]),
          buildItemListJsonLd(
            ui.hubH1,
            SEARCH_GUIDES.map((g) => ({
              name: g.copy[locale].h1,
              path: guidePath(locale, g.slug),
            })),
          ),
        ]}
      />
      <main className="sh-wrap">
        <div className="sh-top">
          <nav className="sh-crumb" aria-label="Breadcrumb">
            <Link href="/">{ui.home}</Link>
            <span aria-hidden="true">/</span>
            <span>{ui.guidesLabel}</span>
          </nav>
          <LangBar active={locale} enHref="/guides" uzHref="/uz" ruHref="/ru" />
        </div>

        <header className="sh-hero">
          <span className="sh-kicker">{ui.hubKicker}</span>
          <h1>{ui.hubH1}</h1>
          <p className="sh-lead">{ui.hubIntro}</p>
        </header>

        <section className="sh-section" aria-labelledby="sh-guides">
          <div className="sh-section-head">
            <h2 id="sh-guides">{ui.guidesLabel}</h2>
            <Link className="sh-more" href="/universities">
              {ui.exploreAllUniversities}
            </Link>
          </div>
          <div className="sh-grid">
            {SEARCH_GUIDES.map((g) => (
              <Link key={g.slug} className="sh-card" href={guidePath(locale, g.slug)}>
                <h3>{g.copy[locale].h1}</h3>
                <p>{g.copy[locale].description}</p>
              </Link>
            ))}
          </div>
        </section>

        {articles.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-articles">
            <div className="sh-section-head">
              <h2 id="sh-articles">{ui.articlesLabel}</h2>
              <Link className="sh-more" href="/articles">
                {ui.articlesLabel} →
              </Link>
            </div>
            <div className="sh-grid">
              {articles.map((a) => (
                <Link
                  key={a.slug}
                  className="sh-card"
                  href={native ? `/${locale}/articles/${a.slug}` : `/articles/${a.slug}`}
                >
                  <span className="sh-card-meta">
                    {a.readingMinutes ? `${a.readingMinutes} ${ui.minutesUnit}` : "CollegeStat"}
                  </span>
                  <h3>{a.title}</h3>
                  {a.summary && <p>{a.summary}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {featuredScholarships.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-schols">
            <div className="sh-section-head">
              <h2 id="sh-schols">{ui.scholarshipsLabel}</h2>
              <Link className="sh-more" href="/scholarships">
                {ui.exploreAllScholarships}
              </Link>
            </div>
            <div className="sh-grid">
              {featuredScholarships.map((s) => (
                <Link key={s.slug} className="sh-card" href={`/scholarships/${s.slug}`}>
                  <span className="sh-card-meta">{s.country || s.provider}</span>
                  <h3>{s.name}</h3>
                  <p>{s.covers || s.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export async function SearchGuidePage({ locale, slug }: { locale: SeoLocale; slug: string }) {
  const guide = getSearchGuide(slug);
  if (!guide) notFound();
  const ui = UI_COPY[locale];
  const copy = guide.copy[locale];
  const native = locale !== "en";
  const [{ universities, total }, scholarships] = await Promise.all([
    loadGuideUniversities(guide),
    Promise.resolve(pickScholarships(guide)),
  ]);

  const relatedArticles = guide.articleSlugs
    .map((s) => (native ? getLocalizedGuide(locale, s) : getArticle(s)))
    .filter((a): a is NonNullable<typeof a> => !!a);

  return (
    <div
      className={`public-page-shell${native ? " notranslate" : ""}`}
      lang={locale}
    >
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: ui.home, path: "/" },
            { name: ui.guidesLabel, path: hubPath(locale) },
            { name: copy.h1, path: guidePath(locale, slug) },
          ]),
          buildFaqJsonLd(copy.faq),
          ...(universities.length > 0
            ? [
                buildItemListJsonLd(
                  copy.h1,
                  universities.map((u) => ({ name: u.name, path: `/university/${u.slug}` })),
                ),
              ]
            : []),
        ]}
      />
      <main className="sh-wrap">
        <div className="sh-top">
          <nav className="sh-crumb" aria-label="Breadcrumb">
            <Link href="/">{ui.home}</Link>
            <span aria-hidden="true">/</span>
            <Link href={hubPath(locale)}>{ui.guidesLabel}</Link>
            <span aria-hidden="true">/</span>
            <span>{copy.h1}</span>
          </nav>
          <LangBar
            active={locale}
            enHref={guidePath("en", slug)}
            uzHref={guidePath("uz", slug)}
            ruHref={guidePath("ru", slug)}
          />
        </div>

        <header className="sh-hero">
          <span className="sh-kicker">{ui.hubKicker}</span>
          <h1>{copy.h1}</h1>
          <p className="sh-lead">{copy.intro}</p>
          <ul className="sh-highlights">
            {copy.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </header>

        {universities.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-unis">
            <div className="sh-section-head">
              <h2 id="sh-unis">
                {ui.universitiesLabel} ({total.toLocaleString()})
              </h2>
              <Link className="sh-more" href={`/universities?${guide.exploreQuery}`}>
                {ui.exploreAllUniversities}
              </Link>
            </div>
            <div className="sh-grid">
              {universities.map((u) => (
                <Link key={u.id} className="sh-card" href={`/university/${u.slug}`}>
                  <span className="sh-card-meta">{universityQuickMeta(u)}</span>
                  <h3>{u.name}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        {scholarships.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-schols">
            <div className="sh-section-head">
              <h2 id="sh-schols">{ui.scholarshipsLabel}</h2>
              <Link className="sh-more" href="/scholarships">
                {ui.exploreAllScholarships}
              </Link>
            </div>
            <div className="sh-grid">
              {scholarships.map((s) => (
                <Link key={s.slug} className="sh-card" href={`/scholarships/${s.slug}`}>
                  <span className="sh-card-meta">
                    {[s.country, s.deadline || s.deadlineNote].filter(Boolean).join(" · ") || s.provider}
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.amountHeadline || s.covers || s.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {relatedArticles.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-related">
            <div className="sh-section-head">
              <h2 id="sh-related">{ui.relatedGuides}</h2>
            </div>
            <div className="sh-grid">
              {relatedArticles.map((a) => (
                <Link
                  key={a.slug}
                  className="sh-card"
                  href={native ? `/${locale}/articles/${a.slug}` : `/articles/${a.slug}`}
                >
                  <h3>{a.title}</h3>
                  {a.summary && <p>{a.summary}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="sh-section" aria-labelledby="sh-faq">
          <div className="sh-section-head">
            <h2 id="sh-faq">{ui.faqHeading}</h2>
          </div>
          <div className="sh-faq">
            {copy.faq.map((item) => (
              <details key={item.question} open>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export function LocalizedArticlePage({ locale, slug }: { locale: NativeSeoLocale; slug: string }) {
  const article = getLocalizedGuide(locale, slug);
  if (!article || !article.body) notFound();
  const ui = UI_COPY[locale];
  const blocks = parseMarkdown(article.body);
  const other = localizedGuideList(locale)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);
  const avail = availableGuideLocales(slug);

  return (
    <div className="public-page-shell notranslate" lang={locale}>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: ui.home, path: "/" },
            { name: ui.guidesLabel, path: `/${locale}` },
            { name: article.title, path: `/${locale}/articles/${article.slug}` },
          ]),
          buildArticleJsonLd({
            slug: article.slug,
            title: article.title,
            provider: "CollegeStat",
            author: article.author,
            publishedAt: article.publishedAt,
            checkedAt: article.updatedAt ?? article.checkedAt,
            url: absoluteUrl(`/${locale}/articles/${article.slug}`),
            summary: article.summary ?? undefined,
          }),
        ]}
      />
      <main className="sh-wrap">
        <div className="sh-top">
          <nav className="sh-crumb" aria-label="Breadcrumb">
            <Link href="/">{ui.home}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${locale}`}>{ui.guidesLabel}</Link>
            <span aria-hidden="true">/</span>
            <span>{article.title}</span>
          </nav>
          <LangBar
            active={locale}
            enHref={`/articles/${article.slug}`}
            uzHref={avail.includes("uz") ? `/uz/articles/${article.slug}` : undefined}
            ruHref={avail.includes("ru") ? `/ru/articles/${article.slug}` : undefined}
          />
        </div>

        <header className="sh-hero">
          <span className="sh-kicker">
            {ui.hubKicker}
            {article.readingMinutes ? ` · ${article.readingMinutes} ${ui.minutesUnit}` : ""}
          </span>
          <h1>{article.title}</h1>
          {article.summary && <p className="sh-lead">{article.summary}</p>}
        </header>

        <article className="sh-article-body">
          <Blocks blocks={blocks} />
          {article.sources.length > 0 && (
            <aside className="sh-sources">
              <h2>{ui.sourcesHeading}</h2>
              <ul>
                {article.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.title}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </article>

        {other.length > 0 && (
          <section className="sh-section" aria-labelledby="sh-more-articles">
            <div className="sh-section-head">
              <h2 id="sh-more-articles">{ui.relatedGuides}</h2>
              <Link className="sh-more" href={`/${locale}`}>
                {ui.guidesLabel} →
              </Link>
            </div>
            <div className="sh-grid">
              {other.map((a) => (
                <Link key={a.slug} className="sh-card" href={`/${locale}/articles/${a.slug}`}>
                  <h3>{a.title}</h3>
                  {a.summary && <p>{a.summary}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
