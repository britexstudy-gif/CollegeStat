"use client";
import "@/app/recovery-refinement.css";
import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Home, RefreshCw, RotateCcw, Search } from "lucide-react";
import { isStaleDeployError, triggerStaleDeployReload } from "@/lib/deploy-recovery";

const QUICK_LINKS = [
  { href: "/universities", label: "Universities" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/rankings", label: "Rankings" },
  { href: "/guides", label: "Guides" },
  { href: "/uz", label: "Oʻzbekcha" },
  { href: "/ru", label: "Русский" },
] as const;

export function RecoveryScreen({
  missing = false,
  retry,
  error,
}: {
  missing?: boolean;
  retry?: () => void;
  error?: Error & { digest?: string };
}) {
  const stale = !missing && isStaleDeployError(error);

  // If the visitor's tab is holding an outdated bundle after a deploy, reload once cleanly.
  useEffect(() => {
    if (stale) triggerStaleDeployReload();
  }, [stale]);

  const code = missing ? "404" : stale ? "UPDATE" : "ERROR";
  const eyebrow = missing
    ? "404 · PAGE NOT FOUND"
    : stale
      ? "NEW VERSION AVAILABLE"
      : "SOMETHING WENT WRONG";
  const title = missing
    ? "We couldn’t find that page."
    : stale
      ? "CollegeStat was just updated."
      : "This page couldn’t load right now.";
  const subtitle = missing
    ? "The link may have moved or been typed wrong. Search 14,000+ universities below or jump back into the catalogue."
    : stale
      ? "Your browser tab had an older copy of the site. Refresh once to load the latest version."
      : "A temporary hiccup interrupted loading. Try again or refresh the page — your saved list and account are safe.";

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  };

  const handleReload = () => {
    if (typeof window !== "undefined") window.location.reload();
  };

  return (
    <div
      className={`research-page recovery-page recovery-simple${missing ? " recovery-illustrated" : ""}`}
    >
      <figure className="recovery-art" aria-hidden="true">
        <svg viewBox="0 0 480 240" fill="none">
          <circle cx="240" cy="120" r="94" fill="currentColor" opacity=".045" />
          <circle cx="240" cy="120" r="74" stroke="currentColor" strokeOpacity=".16" />
          <ellipse cx="240" cy="120" rx="38" ry="74" stroke="currentColor" strokeOpacity=".16" />
          <path
            d="M168 100h144M168 140h144M240 46v148"
            stroke="currentColor"
            strokeOpacity=".16"
          />
          <rect
            x="154"
            y="88"
            width="172"
            height="66"
            rx="12"
            fill="var(--recovery-paper)"
            stroke="currentColor"
            strokeOpacity=".22"
            transform={missing ? "rotate(-4 240 120)" : undefined}
          />
          <text
            x="240"
            y="134"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--cs-font, Inter, system-ui, sans-serif)"
            fontSize={missing ? "46" : "30"}
            fontWeight="600"
            letterSpacing="2.5"
            transform={missing ? "rotate(-4 240 120)" : undefined}
          >
            {code}
          </text>
          <path
            d="M92 178C128 206 174 202 168 182s-50 2-24 16 116 4 160-42 64-52 80-68"
            stroke="currentColor"
            strokeOpacity=".35"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            strokeLinecap="round"
          />
          <path d="m372 88 36-12-14 36-6-17-16-7Z" fill="currentColor" opacity=".82" />
          <path d="m388 95 20-19" stroke="var(--recovery-paper)" />
        </svg>
      </figure>

      <section className="recovery-card">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>

        <form action="/universities" method="get" className="recovery-search">
          <Search size={18} aria-hidden="true" />
          <input
            name="q"
            aria-label="Find a university"
            placeholder="Search a university, country, or scholarship..."
          />
          <button type="submit" aria-label="Search universities">
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="control-row">
          {stale ? (
            <button type="button" className="button button-primary" onClick={handleReload}>
              <RefreshCw size={15} /> Refresh page
            </button>
          ) : retry ? (
            <>
              <button type="button" className="button button-primary" onClick={retry}>
                <RotateCcw size={15} /> Try again
              </button>
              <button type="button" className="button button-secondary" onClick={handleReload}>
                <RefreshCw size={15} /> Reload page
              </button>
            </>
          ) : (
            <button type="button" className="button button-secondary" onClick={handleBack}>
              <ArrowLeft size={15} /> Go back
            </button>
          )}
          <Link
            href="/"
            className={"button " + (retry || stale ? "button-secondary" : "button-primary")}
          >
            <Home size={15} /> Back home
          </Link>
        </div>

        <nav className="recovery-links" aria-label="Popular destinations">
          {QUICK_LINKS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        {!missing && error?.digest && (
          <p className="recovery-digest">Reference: {error.digest}</p>
        )}
      </section>
    </div>
  );
}
