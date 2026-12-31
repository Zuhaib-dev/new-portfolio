"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useTheme } from "next-themes";

export default function PortfolioApp() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme)
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", resolvedTheme === "dark" ? "#000000" : "#ffffff");
  }, [resolvedTheme]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    function register() {
      void navigator.serviceWorker
        .register("/portfolio-sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Storage restrictions must never prevent browsing.
        });
    }
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    // The router normally requests a data stream. Offline, use the cached HTML instead.
    function followOffline(event: MouseEvent) {
      if (
        navigator.onLine ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !anchor ||
        anchor.origin !== location.origin ||
        anchor.target ||
        anchor.hasAttribute("download") ||
        anchor.pathname === location.pathname
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      location.assign(anchor.href);
    }
    document.addEventListener("click", followOffline, true);
    return () => {
      window.removeEventListener("load", register);
      document.removeEventListener("click", followOffline, true);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    // Also cover client-side navigations and assets loaded before the first install.
    const save = async () => {
      if (!navigator.onLine) return;
      const registration = await navigator.serviceWorker.ready;
      if (cancelled) return;
      registration.active?.postMessage({
        type: "visit",
        path: pathname,
        assets: performance
          .getEntriesByType("resource")
          .map((r) => r.name)
          .filter((url) => url.startsWith(location.origin + "/_next/")),
      });
    };
    const timer = window.setTimeout(() => void save(), 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pathname]);
  return null;
}
