import { DEFAULT_LANG, type Lang } from "./i18n/languages";

/** Pages are always rendered in English; Google Translate runs in the browser. */
export async function requestLang(): Promise<Lang> {
  return DEFAULT_LANG;
}
