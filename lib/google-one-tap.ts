/** Google One Tap: the small "Continue as …" prompt for visitors already signed
 * in to Google. The client ID is public; it must be in the Client IDs list of
 * the Google provider in Supabase Auth. */
export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "201995144794-e7fkoechnhufintmuee98ev024etb2bg.apps.googleusercontent.com";

const SIGNED_OUT = "collegestat:signed-out";

/** After a deliberate sign-out, Google may offer the account but must not sign in by itself. */
export function rememberSignOut(signedOut: boolean) {
  try {
    if (signedOut) localStorage.setItem(SIGNED_OUT, "1");
    else localStorage.removeItem(SIGNED_OUT);
  } catch {}
}
export function mayAutoSelect() {
  try {
    return localStorage.getItem(SIGNED_OUT) !== "1";
  } catch {
    return false;
  }
}

/** One Tap stays off staff pages and the steps that finish another sign-in. */
export function oneTapAllowed(path: string) {
  return !/^\/(?:staff|admin|auth\/(?:callback|reset-password|forgot-password))(?:\/|$)/.test(path);
}

/** Google receives the hash; Supabase receives the original and compares them. */
export async function oneTapNonce() {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return { raw, hashed };
}
