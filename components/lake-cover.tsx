"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Snowflake } from "lucide-react";
import { scenes, useScene, useSnow } from "@/hooks/use-appearance";
import { feedback } from "./sound-provider";
import Snowfall from "./snowfall";

const stars = [
  [87, 30],
  [150, 14],
  [206, 40],
  [268, 25],
  [350, 45],
  [430, 16],
  [554, 30],
  [603, 54],
  [660, 18],
];

function Campfire() {
  return (
    <svg className="night-lights" viewBox="0 0 720 240" aria-hidden>
      {stars.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            fill="#e0eaff"
            className="twinkle"
            style={{ animationDelay: -0.73 * i + "s" }}
            d="M-2 0L-.4-.4 0-2 .4-.4 2 0 .4.4 0 2-.4.4Z"
          />
        </g>
      ))}
      <defs>
        <radialGradient id="firelight">
          <stop stopColor="#ffd277" stopOpacity=".86" />
          <stop offset=".46" stopColor="#ff7e20" stopOpacity=".38" />
          <stop offset="1" stopColor="#ff5a00" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="firelight" fill="url(#firelight)">
        <ellipse cx="422" cy="177" rx="53" ry="50" />
        <ellipse cx="423" cy="209" rx="89" ry="15" />
      </g>
      <g className="flames">
        <path
          fill="#ff951c"
          d="M414 180Q404 170 418 157Q423 152 421 143Q433 155 421 167L418 179Z"
        />
        <path
          fill="#ffd44a"
          d="M423 177C413 166 432 160 425 143C436 151 426 163 432 169L427 181Z"
        />
        <path
          fill="#fff5a5"
          d="M417 184Q411 178 419 167L421 156Q426 163 422 170L425 168L424 177Z"
        />
      </g>
      {Array.from({ length: 14 }, (_, i) => (
        <circle
          key={i}
          className="ember"
          cx={410 + ((i * 7) % 25)}
          cy={172 - ((i * 11) % 21)}
          r={i % 3 === 0 ? 1 : 0.65}
          fill={i % 2 ? "#ff9429" : "#fff1a3"}
          style={{
            animationDelay: -i * 0.49 + "s",
            animationDuration: 1.45 + (i % 6) * 0.23 + "s",
          }}
        />
      ))}
    </svg>
  );
}

function DalLake() {
  return (
    <svg className="night-lights" viewBox="0 0 720 240" aria-hidden>
      <g fill="#e0eaff">
        {[
          [161, 32],
          [212, 12],
          [238, 43],
          [284, 18],
          [315, 65],
          [337, 33],
          [375, 10],
          [415, 39],
          [474, 24],
          [532, 9],
          [192, 63],
          [79, 16],
        ].map(([x, y], i) => (
          <path
            key={x}
            className="twinkle"
            style={{ animationDelay: -0.73 * i + "s" }}
            transform={"translate(" + x + " " + y + ")"}
            d="M-3 0h2v-1h1v-2h1v2h1v1h2v1H2v1H1v2H0V2h-1V1h-2z"
          />
        ))}
      </g>
      <g className="lantern" fill="#ffbd4a">
        <circle cx="458" cy="160" r="13" opacity=".14" />
        <circle cx="458" cy="160" r="8" opacity=".35" />
        <rect x="456" y="157" width="4" height="6" fill="#fff8d4" />
      </g>
      {[0, 1, 2].map((group) => (
        <g key={group} className="ripples" style={{ animationDelay: -group * 1.3 + "s" }}>
          {Array.from({ length: 22 }, (_, i) => {
            const x = 36 + ((i * 89 + group * 37) % 628);
            const y = 191 + ((i * 13 + group * 9) % 37);
            return <rect key={i} x={x} y={y} width={3 + (i % 8)} height="1" fill="#96c1ff" />;
          })}
          <path
            fill="#ffcd64"
            d={"M451 " + (194 + group * 8) + "h12v1h-12z m6 3h11v1h-11z m-2 4h7v1h-7z"}
          />
          <path
            fill="#edf5ff"
            d={"M271 " + (174 + group * 13) + "h14v1h-14z m7 4h10v1h-10z m-8 4h9v1h-9z"}
          />
        </g>
      ))}
    </svg>
  );
}

export default function LakeCover({ wish }: { wish: number }) {
  const cover = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [scene] = useScene();
  const [snow, setSnow] = useSnow();
  const animation = scene === "ladakh" ? "campfire" : "lake";

  useEffect(() => {
    const root = document.documentElement;
    if ((root.dataset.cover ?? "ladakh") === scene) return;
    // Wait for the chosen image before fading out the visible scene.
    let cancelled = false;
    // Allow the saved preference to hydrate before requesting another scene.
    const frame = requestAnimationFrame(async () => {
      const next = new Image();
      const src = root.classList.contains("dark") ? scenes[scene].night : scenes[scene].day;
      next.src = matchMedia("(max-width: 520px), (max-resolution: 1dppx)").matches
        ? src.replace(".webp", "-compact.webp")
        : src;
      try {
        await next.decode();
      } catch {
        if (!next.naturalWidth) return;
      }
      if (cancelled) return;
      cover.current?.setAttribute("data-switched", "");
      root.dataset.cover = scene;
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [scene]);

  useEffect(() => {
    const node = cover.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function toggleSnow() {
    feedback("toggle");
    setSnow(snow === "on" ? "off" : "on");
  }

  return (
    <>
      <div ref={cover} className="landscape winter" data-paused={paused || undefined}>
        <div className="lake-scene ladakh" aria-hidden={scene !== "ladakh"}>
          <span className="sr-only dark:hidden">
            A rider and dog beside a turquoise lake in the snowy mountains of Ladakh
          </span>
          <span className="sr-only hidden dark:block">
            Two friends by a campfire on a moonlit lakeshore in Ladakh
          </span>
          <Campfire />
        </div>
        <div className="lake-scene dal-lake" aria-hidden={scene !== "dal-lake"}>
          <span className="sr-only">A shikara crossing Dal Lake in the mountains of Kashmir</span>
          <DalLake />
        </div>
        <span key={wish} aria-hidden className="shooting-star" />
        <div className="winter-controls">
          <button
            type="button"
            aria-pressed={snow === "on"}
            aria-label="Snowfall"
            title={snow === "on" ? "Turn off snow" : "Turn on snow"}
            onClick={toggleSnow}
          >
            <Snowflake size={16} />
          </button>
          <button
            type="button"
            className="lake-pause"
            onClick={() => setPaused(!paused)}
            aria-label={`${paused ? "Play" : "Pause"} ${animation} animation`}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>
      {snow === "on" && <Snowfall />}
    </>
  );
}
