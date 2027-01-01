"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { analyticsBlocked, setAnalytics, trackLink } from "@/lib/analytics";
import { analyticsProject } from "@/lib/analytics-config";

const storageKey = "portfolio:analytics:v1";
type Choice = "allow" | "decline" | "ask" | "blocked";

function readChoice(): Choice {
  if (analyticsBlocked()) return "blocked";
  try {
    const value = localStorage.getItem(storageKey);
    if (value === "allow" || value === "decline") return value;
  } catch {
    // A choice can still apply for the current page.
  }
  return "ask";
}

export function AnalyticsChoice() {
  const [choice, setChoice] = useState<Choice>();
  const privacy = usePathname() === "/privacy";

  useEffect(() => {
    if (!analyticsProject) return;
    setChoice(readChoice());
    function sync(event: StorageEvent) {
      if (!event.key || event.key === storageKey) setChoice(readChoice());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!choice) return;
    void setAnalytics(choice === "allow").catch(() => {});
    if (choice !== "allow") return;
    document.addEventListener("click", trackLink, true);
    document.addEventListener("auxclick", trackLink, true);
    return () => {
      document.removeEventListener("click", trackLink, true);
      document.removeEventListener("auxclick", trackLink, true);
    };
  }, [choice]);

  function choose(value: "allow" | "decline") {
    setChoice(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // Storage is optional.
    }
  }

  if (!choice || (!privacy && choice !== "ask")) return null;
  return (
    <aside
      aria-label="Analytics preferences"
      className={"analytics-choice ph-no-capture " + (privacy ? "inline-choice" : "floating-choice")}
    >
      {choice === "blocked" ? (
        <span>Your browser’s privacy signal has turned off PostHog.</span>
      ) : (
        <>
          <span>
            {privacy ? "PostHog analytics and masked session recordings" : (
              <>Allow analytics and masked session recordings? <Link href="/privacy">Privacy</Link></>
            )}
          </span>
          <div>
            <button aria-pressed={choice === "decline"} onClick={() => choose("decline")}>Decline</button>
            <button aria-pressed={choice === "allow"} onClick={() => choose("allow")}>Allow</button>
          </div>
        </>
      )}
    </aside>
  );
}
