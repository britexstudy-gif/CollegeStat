/** Runs Google Translate's page widget without its own toolbar.
 *
 * The widget swaps text nodes for its own <font> elements, which React does not
 * know about: an update would write to a text node that is no longer on the
 * page, and a removal would throw. keepReactInStep() maps each replaced text
 * node to its translation so both keep working. */
import { LANG_COOKIE } from "@/lib/i18n/languages";
import { TRANSLATE_LANGUAGES, pickTranslateLang, type TranslateLang } from "@/lib/i18n/translate-languages";

const cookie = (name: string) =>
  document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.slice(name.length + 1);

export const currentTranslateLang = () => pickTranslateLang(cookie(LANG_COOKIE), navigator.languages);

/** The widget reads its target from `googtrans`, and may save its own copy on the parent domain. */
function setTarget(google: string | null) {
  const value = google ? `googtrans=/en/${google}; path=/` : "googtrans=; path=/; max-age=0";
  document.cookie = value;
  const parent = location.hostname.split(".").slice(-2).join(".");
  if (parent.includes(".")) document.cookie = "googtrans=; path=/; max-age=0; domain=." + parent;
}

let patched = false;
function keepReactInStep() {
  if (patched) return;
  patched = true;
  // React's text node -> what the page shows for it; `owner` is the way back.
  const translated = new WeakMap<Node, Element | Text>();
  const owner = new WeakMap<Node, Node>();
  const live = (text: Node) => {
    const font = translated.get(text);
    return !text.parentNode && font?.parentNode ? font : null;
  };
  new MutationObserver((records) => {
    // The widget puts a <font> next to the text node, then takes the text node out.
    const added = new Set<Node>();
    for (const r of records) {
      for (const n of r.addedNodes) if (n.nodeName === "FONT") added.add(n);
      for (const n of r.removedNodes) {
        if (n.nodeType !== Node.TEXT_NODE || n.parentNode) continue;
        const font = [r.previousSibling, r.nextSibling].find((x) => x && added.has(x));
        if (!font) continue;
        added.delete(font);
        translated.set(owner.get(n) ?? n, font as Element);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  const { removeChild, insertBefore } = Node.prototype;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode === this) return removeChild.call(this, child) as T;
    const font = live(child);
    if (font?.parentNode === this) removeChild.call(this, font);
    return child;
  };
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, before: Node | null): T {
    if (!before || before.parentNode === this) return insertBefore.call(this, node, before) as T;
    const font = live(before);
    return insertBefore.call(this, node, font?.parentNode === this ? font : null) as T;
  };
  const value = Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue")!;
  Object.defineProperty(Node.prototype, "nodeValue", {
    ...value,
    set(this: Node, text: string | null) {
      value.set!.call(this, text);
      const shown = live(this);
      if (!shown) return;
      // The widget never translates the same node twice, so show the new text in a fresh one.
      const fresh = document.createTextNode(text ?? "");
      owner.set(fresh, this);
      shown.parentNode!.replaceChild(fresh, shown);
      translated.set(this, fresh);
    },
  });
}

type Widget = { translate?: { TranslateElement?: new (options: object, id: string) => unknown } };
let loading = false;
function load() {
  if (loading) return;
  loading = true;
  keepReactInStep();
  const host = document.createElement("div");
  host.id = "google-translate-host";
  host.hidden = true;
  document.body.appendChild(host);
  (window as unknown as Record<string, unknown>).csTranslateReady = () => {
    const Element = (window as unknown as { google?: Widget }).google?.translate?.TranslateElement;
    if (Element) new Element({ pageLanguage: "en", autoDisplay: false }, host.id);
  };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=csTranslateReady";
  script.async = true;
  document.head.appendChild(script);
}

/** Shows the page in the reader's language. Call after hydration. */
export function startTranslation(lang: TranslateLang) {
  const google = TRANSLATE_LANGUAGES.find((l) => l.code === lang)!.google;
  setTarget(google === "en" ? null : google);
  if (google !== "en") load();
}

export function chooseTranslation(lang: TranslateLang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  const google = TRANSLATE_LANGUAGES.find((l) => l.code === lang)!.google;
  setTarget(google === "en" ? null : google);
  // The widget has no reliable way back to the original or between languages.
  if (loading) location.reload();
  else if (google !== "en") load();
}
