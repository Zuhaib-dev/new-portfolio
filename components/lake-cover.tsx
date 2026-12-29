"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function LakeCover({ wish }: { wish: number }) {
  const cover = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = cover.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={cover} className="landscape" data-paused={paused || undefined}>
      <div
        className="lake-scene"
        role="img"
        aria-label="A shikara crossing Dal Lake in the mountains of Kashmir"
      >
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
        <span key={wish} aria-hidden className="shooting-star" />
      </div>
      <button
        className="lake-pause"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play lake animation" : "Pause lake animation"}
      >
        {paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
    </div>
  );
}
