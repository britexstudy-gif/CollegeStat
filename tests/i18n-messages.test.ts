import { test } from "node:test";
import assert from "node:assert/strict";
import { fillVars, translate, translateFrom } from "../lib/i18n/messages";
import { resolveLang, type Lang } from "../lib/i18n/languages";
import { pickTranslateLang, retiredLanguageRedirect } from "../lib/i18n/translate-languages";
import { en } from "../lib/i18n/locales/en";

test("missing messages fall back to English, then to the key", () => {
  type Key = "hello" | "only_en" | "nowhere";
  const dicts: Partial<Record<Lang, Partial<Record<Key, string>>>> = {
    en: { hello: "Hello", only_en: "English only" },
    ru: { hello: "Привет" },
  };
  assert.equal(translateFrom(dicts, "ru", "hello"), "Привет");
  assert.equal(translateFrom(dicts, "ru", "only_en"), "English only");
  assert.equal(translateFrom(dicts, "de", "hello"), "Hello");
  assert.equal(translateFrom(dicts, "ru", "nowhere"), "nowhere");
});

test("placeholders are filled; unknown ones stay visible", () => {
  assert.equal(fillVars("{n} of {max}", { n: 3, max: 5 }), "3 of 5");
  assert.equal(fillVars("{n} of {max}", { n: 0 }), "0 of {max}");
  assert.equal(fillVars("no vars {n}"), "no vars {n}");
  assert.equal(translate("en", "obp.title.named", { name: "Aziza" }), "Aziza, your personalised plan");
});

test("every English message has text", () => {
  for (const [key, text] of Object.entries(en)) assert.ok(text.trim(), key + " is empty");
});

test("translation uses the saved choice, then the browser, then English", () => {
  assert.equal(pickTranslateLang("ru", ["de-DE"]), "ru");
  assert.equal(pickTranslateLang("xx", ["fr-FR", "kk-KZ"]), "kk");
  assert.equal(pickTranslateLang(undefined, ["zh-TW"]), "zh");
  assert.equal(pickTranslateLang(null, ["fr", "it"]), "en");
});

test("old ?lang= addresses lead to the one English page and keep the choice", () => {
  const moved = retiredLanguageRedirect(new Request("https://collegestat.xyz/rankings?lang=uz&q=mit"));
  assert.equal(moved?.status, 301);
  assert.equal(moved?.headers.get("location"), "/rankings?q=mit");
  assert.match(moved?.headers.get("set-cookie") ?? "", /^cs-lang=uz;/);
  for (const path of ["/rankings", "/rankings?lang=xx", "/api/catalog?lang=ru"])
    assert.equal(retiredLanguageRedirect(new Request("https://collegestat.xyz" + path)), null);
});

test("language comes from the cookie, then the browser, then English", () => {
  assert.equal(resolveLang("ru", "de-DE,de;q=0.9"), "ru");
  assert.equal(resolveLang("xx", "fr-FR, de;q=0.8"), "de");
  assert.equal(resolveLang(undefined, "zh-CN"), "zh");
  assert.equal(resolveLang(null, "fr, it"), "en");
});
