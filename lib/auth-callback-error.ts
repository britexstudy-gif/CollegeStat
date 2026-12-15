/** Why a provider sent the visitor back without a session. Supabase puts the
 * reason in the query or the hash; the raw text is never shown. */
export type CallbackProblem = "au.cb.expired" | "au.cb.cancelled" | "au.cb.noemail" | "au.cb.provider";

export function callbackProblem(search: string, hash = ""): CallbackProblem | null {
  const query = new URLSearchParams(search),
    fragment = new URLSearchParams(hash.replace(/^#/, ""));
  const read = (name: string) => query.get(name) || fragment.get(name) || "";
  const error = read("error"),
    code = read("error_code"),
    text = read("error_description");
  if (!error && !code) return null;
  if (/otp_expired|flow_state_expired|bad_oauth_state/.test(code)) return "au.cb.expired";
  if (/email/i.test(text) && /external provider|verified|getting user/i.test(text)) return "au.cb.noemail";
  if (error === "access_denied") return "au.cb.cancelled";
  if (error === "server_error" || /provider|exchange/i.test(code + text)) return "au.cb.provider";
  return "au.cb.expired";
}
