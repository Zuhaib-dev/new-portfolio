"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

const key = "portfolio:homepage-visit";
const format = new Intl.NumberFormat("en-US");
type Total = { count: number; legacyEstimate: number; preview?: boolean };
let counted = false;
let pending: Promise<Total> | undefined;

async function readVisits() {
  try {
    counted ||= sessionStorage.getItem(key) === "1";
  } catch {
    // Page memory still deduplicates visits if storage is disabled.
  }
  const visit = !counted;
  const response = await fetch("/api/visitor-count", {
    cache: "no-store",
    method: visit ? "POST" : "GET",
    headers: visit ? { "X-Portfolio-Visit": "1" } : {},
  });
  if (!response.ok) throw new Error("Visit count unavailable");
  const data = await response.json();
  if (!Number.isSafeInteger(data?.count) || data.count < 0) throw new Error("Invalid count");
  counted = true;
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage may be read-only.
  }
  return data;
}

export default function VisitorCounter() {
  const [total, setTotal] = useState<Total>();
  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let mounted = true;
    function load() {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", load);
      pending ??= readVisits().finally(() => {
        pending = undefined;
      });
      pending
        .then((value) => {
          if (mounted) setTotal(value);
        })
        .catch(() => {});
    }
    document.addEventListener("visibilitychange", load);
    load();
    return () => {
      mounted = false;
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  useEffect(() => {
    const el = number.current;
    if (!el || !total) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1150));
      el.textContent = format.format(Math.round(total.count * (1 - (1 - t) ** 5)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [total]);

  if (!total) return null;
  const label =
    format.format(total.count) +
    (total.preview ? " preview" : "") +
    " homepage visits, including " +
    format.format(total.legacyEstimate) +
    " estimated before migration";
  return (
    <span className="profile-visits" title={label}>
      <Eye size={13} aria-hidden />
      <span ref={number} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}
