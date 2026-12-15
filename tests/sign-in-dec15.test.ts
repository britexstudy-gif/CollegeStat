import { test } from "node:test";
import assert from "node:assert/strict";
import { callbackProblem } from "../lib/auth-callback-error";
import { authAvailability } from "../lib/auth-availability";
import { googleDirect, parseGoogleReturn } from "../lib/google-direct";
import { oneTapAllowed, oneTapNonce } from "../lib/google-one-tap";

test("a provider return explains what went wrong", () => {
  assert.equal(callbackProblem("?code=abc"), null);
  assert.equal(callbackProblem("?error=access_denied&error_description=The+user+denied"), "au.cb.cancelled");
  assert.equal(callbackProblem("?error=access_denied&error_code=otp_expired"), "au.cb.expired");
  assert.equal(
    callbackProblem("?error=server_error&error_description=Error+getting+user+email+from+external+provider"),
    "au.cb.noemail",
  );
  assert.equal(
    callbackProblem("", "#error=server_error&error_description=Unable+to+exchange+external+code"),
    "au.cb.provider",
  );
});

test("GitHub is offered only when Auth confirms it", () => {
  assert.equal(authAvailability({ external: { github: true } }).github, true);
  assert.equal(authAvailability({ external: { github: "true" } }).github, false);
});

test("One Tap stays off staff pages and unfinished sign-ins", () => {
  for (const path of ["/", "/auth/sign-in", "/rankings"]) assert.equal(oneTapAllowed(path), true, path);
  for (const path of ["/staff/college-console", "/auth/callback", "/auth/reset-password"])
    assert.equal(oneTapAllowed(path), false, path);
});

test("the One Tap nonce is sent hashed", async () => {
  const { raw, hashed } = await oneTapNonce();
  assert.match(raw, /^[0-9a-f]{64}$/);
  assert.match(hashed, /^[0-9a-f]{64}$/);
  assert.notEqual(raw, hashed);
});

test("direct Google sign-in runs only on the registered addresses", () => {
  assert.equal(googleDirect("https://collegestat.xyz"), true);
  assert.equal(googleDirect("http://localhost:5173"), false);
  assert.equal(googleDirect("https://collegestat.xyz.example.com"), false);
});

test("a direct Google return must match the request this tab sent", () => {
  const saved = { nonce: "n", state: "s", next: "/rankings" };
  assert.deepEqual(parseGoogleReturn("#id_token=abc&state=s", saved), { token: "abc", nonce: "n", next: "/rankings" });
  assert.deepEqual(parseGoogleReturn("#id_token=abc&state=other", saved), { problem: "au.cb.expired" });
  assert.deepEqual(parseGoogleReturn("#id_token=abc", {}), { problem: "au.cb.expired" });
  assert.deepEqual(parseGoogleReturn("#error=access_denied&state=s", saved), { problem: "au.cb.cancelled" });
  assert.equal(parseGoogleReturn("", saved), null);
});
