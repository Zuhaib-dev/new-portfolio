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
    fetch("/api/github", { signal })
      .then((response) => (response.ok ? response.json() : null))
      .then(setStats)
      .catch(() => setStats(null));
    fetch("/api/github/contributions?username=Zuhaib-dev", { signal })
      .then((response) => response.json())
      .then((data) => setDays(data.contributions ?? []))
      .catch(() => setDays([]));
    return () => controller.abort();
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
