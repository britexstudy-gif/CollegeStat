import assert from "node:assert/strict";
import test from "node:test";
import { isStaleDeployError, triggerStaleDeployReload } from "../lib/deploy-recovery";

test("isStaleDeployError detects stale Vite/Next chunk errors and ignores normal errors", () => {
  for (const err of [
    new Error("Failed to fetch dynamically imported module: https://collegestat.xyz/_next/static/chunks/foo.js"),
    new TypeError("Importing a module script failed."),
    new Error("Unable to preload CSS for /_next/static/css/app.css"),
    Object.assign(new Error("Loading chunk 42 failed."), { name: "ChunkLoadError" }),
  ]) {
    assert.equal(isStaleDeployError(err), true, String(err));
  }
  for (const err of [
    new Error("Network request timed out"),
    new TypeError("Cannot read properties of undefined"),
    null,
    "",
  ]) {
    assert.equal(isStaleDeployError(err), false, String(err));
  }
});

test("triggerStaleDeployReload reloads once and enforces a 30s cooldown against reload loops", () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  let reloads = 0;
  const reload = () => {
    reloads += 1;
  };
  assert.equal(triggerStaleDeployReload(storage, reload, 100_000), true);
  assert.equal(reloads, 1);
  // Second attempt within 30s is suppressed.
  assert.equal(triggerStaleDeployReload(storage, reload, 110_000), false);
  assert.equal(reloads, 1);
  // After 30s cooldown, a reload is allowed again.
  assert.equal(triggerStaleDeployReload(storage, reload, 131_000), true);
  assert.equal(reloads, 2);
});
