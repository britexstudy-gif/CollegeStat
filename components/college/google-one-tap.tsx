"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { getSupabase } from "@/lib/supabase/client";
import { safeNext } from "@/lib/domain";
import { postAuthDestination, writeSessionHint, WELCOME_PATH } from "@/lib/auth-navigation";
import { startGoogleRedirect } from "@/lib/google-direct";
import { GOOGLE_CLIENT_ID, mayAutoSelect, oneTapAllowed, oneTapNonce, rememberSignOut } from "@/lib/google-one-tap";
import { useCollege } from "./provider";
import { useT } from "./i18n";

type GoogleId = {
  initialize: (options: Record<string, unknown>) => void;
  prompt: () => void;
  cancel: () => void;
};
const googleId = () =>
  (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id;

let script: Promise<void> | null = null;
function loadGoogle() {
  script ??= new Promise<void>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.async = true;
    tag.onload = () => resolve();
    tag.onerror = () => {
      script = null;
      reject(new Error("Google sign-in did not load"));
    };
    document.head.appendChild(tag);
  });
  return script;
}

/** Offers Google sign-in to signed-out visitors. Anything that stops the prompt
 * (no Google session, a blocked script, a dismissed prompt) is silent: the
 * normal sign-in page still works. */
export function GoogleOneTap() {
  const s = useCollege(),
    t = useT(),
    router = useRouter(),
    path = usePathname() || "/";
  const [destination, setDestination] = useState<{ userId: string; href: string } | null>(null);
  const allowed = oneTapAllowed(path);
  const waiting = s.configured && s.authReady && !s.user && allowed;
  const finish = useRef<(credential: string, nonce: string) => void>(() => {});
  useEffect(() => {
    finish.current = async (credential, nonce) => {
      const db = getSupabase();
      if (!db) return;
      try {
        const { data, error } = await db.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
        if (error || !data.user) throw error ?? new Error("no session");
        rememberSignOut(false);
        writeSessionHint(true);
        const onSignIn = location.pathname.startsWith("/auth/");
        const next = onSignIn ? safeNext(new URLSearchParams(location.search).get("next") || "/dashboard") : "/";
        const href = postAuthDestination(next, data.user);
        // On a public page the visitor stays put; only new accounts go on to the welcome questions.
        if (onSignIn || href === WELCOME_PATH) setDestination({ userId: data.user.id, href });
      } catch {
        if (location.pathname.startsWith("/auth/")) {
          const next = safeNext(new URLSearchParams(location.search).get("next") || "/dashboard");
          if (await startGoogleRedirect(db, next).then(() => true, () => false)) return;
        }
        toast.error(t("au.err.provider", { name: "Google" }));
      }
    };
  }, [t]);
  useEffect(() => {
    if (!waiting) return;
    let live = true;
    void (async () => {
      try {
        const [nonce] = await Promise.all([oneTapNonce(), loadGoogle()]);
        const id = googleId();
        if (!live || !id) return;
        id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response: { credential?: string }) => {
            if (response.credential) finish.current(response.credential, nonce.raw);
          },
          nonce: nonce.hashed,
          auto_select: mayAutoSelect(),
          cancel_on_tap_outside: false,
          itp_support: true,
          use_fedcm_for_prompt: true,
          context: "signin",
        });
        id.prompt();
      } catch {}
    })();
    return () => {
      live = false;
      googleId()?.cancel();
    };
  }, [waiting]);
  // Wait for the signed-in context, so a protected page does not bounce back.
  useEffect(() => {
    if (!destination || s.user?.id !== destination.userId) return;
    router.replace(destination.href);
    setDestination(null);
  }, [destination, s.user?.id, router]);
  return null;
}
