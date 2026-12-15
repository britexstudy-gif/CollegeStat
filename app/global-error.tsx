"use client";
import { useEffect } from "react";
import { isStaleDeployError, triggerStaleDeployReload } from "@/lib/deploy-recovery";

/** Last-resort boundary when the root layout itself fails. Uses inline styles so
 * it still renders cleanly even if stylesheets fail to load. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const stale = isStaleDeployError(error);

  useEffect(() => {
    if (stale) triggerStaleDeployReload();
  }, [stale]);

  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>CollegeStat — Page unavailable</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          background: "#faf9f6",
          color: "#111827",
        }}
      >
        <main style={{ maxWidth: 460, width: "100%", textAlign: "center" }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", color: "#6b7280", margin: "0 0 10px" }}>
            {stale ? "NEW VERSION AVAILABLE" : "COLLEGESTAT"}
          </p>
          <h1 style={{ fontSize: 28, lineHeight: 1.2, margin: "0 0 12px" }}>
            {stale ? "CollegeStat was just updated." : "This page couldn’t load right now."}
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: "#4b5563", margin: "0 0 24px" }}>
            {stale
              ? "Refresh once to load the newest version of the site."
              : "A temporary issue interrupted loading. Refresh the page or go back home."}
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: 0,
                background: "#245fe8",
                color: "#fff",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Refresh page
            </button>
            {!stale && (
              <button
                type="button"
                onClick={reset}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  background: "#fff",
                  color: "#111827",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Try again
              </button>
            )}
            <a
              href="/"
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
                background: "#fff",
                color: "#111827",
                fontSize: 14,
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Back home
            </a>
          </div>
          {error?.digest && (
            <p style={{ marginTop: 18, fontSize: 12, color: "#9ca3af", fontFamily: "monospace" }}>
              Reference: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
