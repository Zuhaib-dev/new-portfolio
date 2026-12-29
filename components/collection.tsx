"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";

type Entry = {
  title: string;
  author?: string;
  year?: string;
  genre: string;
  status?: string;
  rating: number;
  note: string;
};

export function Collection({ title, entries }: { title: string; entries: Entry[] }) {
  const [filter, setFilter] = useState("All");
  const modes = title === "Books" ? ["All", "Reading", "Read", "5 stars"] : ["All", "5 stars"];
  const visible = entries.filter(
    (item) =>
      filter === "All" || (filter === "5 stars" ? item.rating === 5 : item.status === filter),
  );
  const average = entries.reduce((sum, item) => sum + item.rating, 0) / entries.length;
  return (
    <div className="archive journal">
      <h1>{title}</h1>
      <p>
        {title === "Books"
          ? "What I’m reading and what stayed with me."
          : "Films and shows I keep thinking about."}
      </p>
      <div className="collection-filters">
        {modes.map((mode) => (
          <button key={mode} aria-pressed={mode === filter} onClick={() => setFilter(mode)}>
            {mode}
          </button>
        ))}
        <span>{average.toFixed(1)} / 5 average</span>
      </div>
      <ol key={filter} aria-live="polite" className="collection">
        {visible.map((item) => (
          <li key={item.title}>
            <div>
              <h2>{item.title}</h2>
              <p>
                {item.author || item.year} · {item.genre}
                {item.status && " · " + item.status}
              </p>
            </div>
            <span aria-label={item.rating + " out of 5"}>
              <Star size={14} fill="currentColor" /> {item.rating}/5
            </span>
            <p>{item.note}</p>
          </li>
        ))}
      </ol>
      <Link className="directory-link" href="/#personal-life">
        ← Back to the portfolio
      </Link>
    </div>
  );
}
