/** The site is written in English; Google Translate shows it in other languages
 * (components/college/google-translate.ts). `cs-lang` keeps the reader's choice. */
import { LANG_COOKIE } from "./languages";

export const TRANSLATE_LANGUAGES = [
  { code: "en", google: "en", name: "English" },
  { code: "uz", google: "uz", name: "Oʻzbekcha" },
  { code: "ru", google: "ru", name: "Русский" },
  { code: "kk", google: "kk", name: "Қазақша" },
  { code: "ky", google: "ky", name: "Кыргызча" },
  { code: "tg", google: "tg", name: "Тоҷикӣ" },
  { code: "es", google: "es", name: "Español" },
  { code: "de", google: "de", name: "Deutsch" },
  { code: "zh", google: "zh-CN", name: "中文" },
] as const;
export type TranslateLang = (typeof TRANSLATE_LANGUAGES)[number]["code"];

export const isTranslateLang = (value: unknown): value is TranslateLang =>
  TRANSLATE_LANGUAGES.some((l) => l.code === value);

/** Saved choice first, then the browser's languages in order, then English. */
export function pickTranslateLang(saved: string | null | undefined, browser: readonly string[] = []): TranslateLang {
  if (isTranslateLang(saved)) return saved;
  for (const tag of browser.slice(0, 20)) {
    const code = tag.slice(0, 2).toLowerCase();
    if (isTranslateLang(code)) return code;
  }
  return "en";
}

/** Old `?lang=xx` addresses now lead to the one English address. The cookie
 * keeps the visitor's language, so the page still opens translated for them. */
export function retiredLanguageRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang");
  if (!isTranslateLang(lang) || url.pathname.startsWith("/api/")) return null;
  url.searchParams.delete("lang");
  return new Response(null, {
    status: 301,
    headers: {
      Location: url.pathname + url.search,
      "Cache-Control": "public, max-age=0",
      "Set-Cookie": `${LANG_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`,
    },
  });
}
