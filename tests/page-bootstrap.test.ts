import assert from "node:assert/strict";
import test from "node:test";
import { defersPublicCatalogue } from "../lib/page-bootstrap";

test("account and external reading bootstraps defer cards while discovery retains SSR data", () => {
  for (const path of [
    "/auth/sign-in",
    "/auth/sign-up",
    "/auth/forgot-password",
    "/staff/college-console/sign-in",
    "/staff/college-console",
    "/admin",
    "/dashboard",
    "/dashboard/universities",
    "/dashboard/university/mit",
    "/dashboard/rankings",
    "/dashboard/compare",
    "/dashboard/library/resources/funding",
    "/dashboard/prepare",
    "/dashboard/profile",
    "/profile",
    "/saved",
    "/articles",
    "/articles/how-to-write-a-college-essay",
    "/rankings",
    "/scholarships",
    "/scholarships/stipendium-hungaricum",
    "/guides",
    "/guides/study-in-korea",
    "/uz",
    "/uz/articles/sat-central-asia",
    "/ru",
    "/ru/guides/universities-under-5000",
  ])
    assert.equal(defersPublicCatalogue(path), true, path);
  for (const path of [
    "",
    "/",
    "/universities",
    "/university/mit",
    "/authentic",
    "/dashboard-fake",
    "/administrator",
    "/articles-extra",
    "/rankings-extra",
    "/uzbekistan",
    "/russia",
  ])
    assert.equal(defersPublicCatalogue(path), false, path);
});
