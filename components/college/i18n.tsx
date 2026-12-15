"use client";
import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_LANG, type Lang } from "@/lib/i18n/languages";
import { TRANSLATE_LANGUAGES, type TranslateLang } from "@/lib/i18n/translate-languages";
import { chooseTranslation, currentTranslateLang, startTranslation } from "./google-translate";
import { translate, type MessageKey, type MessageVars } from "@/lib/i18n/messages";
import "./i18n.css";

export type Translate = (key: MessageKey, vars?: MessageVars) => string;
type I18n = {
  /** The language the site is written in; always English. */
  lang: Lang;
  /** The language the reader sees, through Google Translate. */
  shownLang: TranslateLang;
  setShownLang: (lang: TranslateLang) => void;
  t: Translate;
};
const t: Translate = (key, vars) => translate(DEFAULT_LANG, key, vars);
const Context = createContext<I18n>({ lang: DEFAULT_LANG, shownLang: "en", setShownLang: () => {}, t });

/** Pages are rendered in English. After hydration, Google Translate shows them
 * in the reader's saved language, or else the first browser language we list. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [shownLang, setShown] = useState<TranslateLang>("en");
  useEffect(() => {
    const lang = currentTranslateLang();
    setShown(lang);
    const start = () => setTimeout(() => startTranslation(lang), 0);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);
  const setShownLang = useCallback((next: TranslateLang) => {
    setShown(next);
    chooseTranslation(next);
  }, []);
  const value = useMemo<I18n>(() => ({ lang: DEFAULT_LANG, shownLang, setShownLang, t }), [shownLang, setShownLang]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useI18n = () => useContext(Context);
export const useT = () => useContext(Context).t;

/** Renders a message that marks emphasis with <em>…</em> or <b>…</b>, so a
 * translation can move the emphasised words to wherever they belong. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(<em>.*?<\/em>|<b>.*?<\/b>)/).map((part, i) =>
        part.startsWith("<em>") ? (
          <em key={i}>{part.slice(4, -5)}</em>
        ) : part.startsWith("<b>") ? (
          <b key={i}>{part.slice(3, -4)}</b>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Language menu. `compact` shows only the icon and code (navbar);
 * otherwise the current language name is shown (settings, onboarding). */
export function LanguageSwitcher({ compact = false, align = "end" }: { compact?: boolean; align?: "start" | "end" }) {
  const { shownLang, setShownLang, t } = useI18n();
  const current = TRANSLATE_LANGUAGES.find((l) => l.code === shownLang)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={"lang-switch notranslate" + (compact ? " is-compact" : "")}
          aria-label={t("lang.label") + ": " + current.name}
          title={t("lang.label")}
        >
          <Languages size={17} aria-hidden="true" />
          <span>{compact ? current.code.toUpperCase() : current.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="lang-menu notranslate">
        {TRANSLATE_LANGUAGES.map((l) => (
          <DropdownMenuItem key={l.code} lang={l.code} onSelect={() => setShownLang(l.code)}>
            <span>{l.name}</span>
            {l.code === shownLang && <Check size={15} aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
        <p className="lang-credit">Translated by Google</p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
