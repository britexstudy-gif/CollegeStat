"use client";
import { useEffect } from "react";
import { isStaleDeployError, triggerStaleDeployReload } from "@/lib/deploy-recovery";

/** Silently recovers an open tab when a newer deployment rotates hashed JS/CSS
 * chunks (Vite's `vite:preloadError` or dynamic-import rejections), reloading at
 * most once per 30 seconds so the visitor gets the fresh version instead of an
 * error or stale page. */
export function DeployRecovery() {
  useEffect(() => {
    const onPreloadError = (event: Event) => {
      event.preventDefault();
      triggerStaleDeployReload();
    };
    const onError = (event: ErrorEvent) => {
      if (isStaleDeployError(event.error ?? event.message)) {
        triggerStaleDeployReload();
      }
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (isStaleDeployError(event.reason)) {
        event.preventDefault();
        triggerStaleDeployReload();
      }
    };
    window.addEventListener("vite:preloadError", onPreloadError);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("vite:preloadError", onPreloadError);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
