import type { SupabaseClient } from "@supabase/supabase-js";
import { GOOGLE_CLIENT_ID, oneTapNonce } from "@/lib/google-one-tap";

/** Google sign-in on our own domain, so Google's screen says "to continue to
 * collegestat.xyz" instead of the Supabase project address. Google returns an
 * ID token to /auth/callback and Supabase signs in with it.
 * Only on the addresses whose /auth/callback is an authorized redirect URI of the
 * Google client; previews and localhost keep the Supabase redirect. */
const DIRECT_ORIGINS = ["https://collegestat.xyz", "https://www.collegestat.xyz"];
export const googleDirect = (origin: string) => DIRECT_ORIGINS.includes(origin);

const KEY = "collegestat-google-direct";
type Saved = { nonce?: string; state?: string; next?: string };
export type GoogleReturn = { token: string; nonce: string; next: string } | { problem: "au.cb.cancelled" | "au.cb.expired" };

/** Sends the browser to Google. `next` is where to land after sign-in. */
export async function startGoogleDirect(next: string) {
  const { raw, hashed } = await oneTapNonce();
  const state = crypto.randomUUID();
  sessionStorage.setItem(KEY, JSON.stringify({ nonce: raw, state, next }));
  const query = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: location.origin + "/auth/callback",
    response_type: "id_token",
    scope: "openid email profile",
    nonce: hashed,
    state,
    prompt: "select_account",
  });
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + query);
}

/** Google's answer in the URL fragment, checked against what this tab sent.
 * null when the fragment is not a Google answer. */
export function parseGoogleReturn(fragment: string, saved: Saved): GoogleReturn | null {
  const hash = new URLSearchParams(fragment.replace(/^#/, ""));
  const token = hash.get("id_token");
  if (!token && !(hash.has("error") && hash.has("state"))) return null;
  if (!saved.state || hash.get("state") !== saved.state) return { problem: "au.cb.expired" };
  if (!token) return { problem: hash.get("error") === "access_denied" ? "au.cb.cancelled" : "au.cb.expired" };
  if (!saved.nonce) return { problem: "au.cb.expired" };
  return { token, nonce: saved.nonce, next: saved.next || "/dashboard" };
}

export function readGoogleReturn() {
  let saved: Saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {};
  } catch {}
  const result = parseGoogleReturn(location.hash, saved);
  if (result) {
    // One use only, and the token leaves the address bar.
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
    history.replaceState(null, "", location.pathname + location.search);
  }
  return result;
}

/** The Supabase redirect, used when Supabase does not accept this site's own Google client. */
export async function startGoogleRedirect(db: SupabaseClient, next: string) {
  const { error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin + "/auth/callback?next=" + encodeURIComponent(next) },
  });
  if (error) throw error;
}
