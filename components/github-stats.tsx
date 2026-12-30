"use client";

import { useEffect, useState } from "react";
import type { Activity } from "react-activity-calendar";
import { ArrowUpRight, Star, GitFork } from "lucide-react";

type Stats = { stars: number; forks: number };

export default function GithubStats() {
  const [days, setDays] = useState<Activity[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let retry: ReturnType<typeof setTimeout>;
    async function load(canRetry: boolean) {
      clearTimeout(retry);
      if (!navigator.onLine) {
        setDays((value) => value ?? []);
        return;
      }
      const read = (path: string) =>
        fetch(path, { signal })
          .then((response) => (response.ok ? response.json() : null))
          .catch(() => null);
      const results = await Promise.all([
        read("/api/github").then((totals) => {
          if (!totals || totals.error || signal.aborted) return false;
          setStats(totals);
          return true;
        }),
        read("/api/github/contributions?username=Zuhaib-dev").then((activity) => {
          if (signal.aborted) return false;
          if (!Array.isArray(activity?.contributions) || activity.error) {
            setDays((value) => value ?? []);
            return false;
          }
          setDays(activity.contributions);
          return true;
        }),
      ]);
      if (!signal.aborted && canRetry && results.includes(false)) {
        retry = setTimeout(() => load(false), 15000);
      }
    }
    const reconnect = () => load(true);
    reconnect();
    window.addEventListener("online", reconnect);
    return () => {
      clearTimeout(retry);
      controller.abort();
      window.removeEventListener("online", reconnect);
    };
  }, []);

  // Keep the grid aligned to Sundays even when the API starts mid-week.
  const offset = days?.length ? new Date(days[0].date).getUTCDay() : 0;
  const total = days?.reduce((sum, day) => sum + day.count, 0);

  return (
    <section className="chapter" id="github-stats">
      <div className="chapter-head">
        <h2>Contributions</h2>
        <a href="https://github.com/Zuhaib-dev" target="_blank" rel="noreferrer">
          @Zuhaib-dev <ArrowUpRight size={14} />
        </a>
      </div>
      {days?.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Activity is temporarily unavailable.{" "}
          <a className="underline" href="https://github.com/Zuhaib-dev">
            View on GitHub
          </a>
        </p>
      ) : (
        <>
          <div className="activity-summary">
            <span>
              {total === undefined ? (
                "Loading activity…"
              ) : (
                <>
                  <strong>{total.toLocaleString("en-US")}</strong> contributions in the last year
                </>
              )}
            </span>
            {stats && (
              <span>
                <Star size={13} aria-label="Stars" />
                {stats.stars} <GitFork size={13} aria-label="Forks" />
                {stats.forks}
              </span>
            )}
          </div>
          <div className="calendar" aria-hidden>
            {days
              ? days.map(({ date, count, level }, i) => (
                  <span
                    key={date}
                    data-level={level}
                    style={i === 0 ? { gridRow: offset + 1 } : undefined}
                    title={
                      count + (count === 1 ? " contribution on " : " contributions on ") + date
                    }
                  />
                ))
              : null}
          </div>
        </>
      )}
    </section>
  );
}
