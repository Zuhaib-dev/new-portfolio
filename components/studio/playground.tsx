"use client";
import { track } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Flower2, Link2, RotateCcw, RotateCw, Ticket } from "lucide-react";
import { LakeTicket } from "./examples/ticket";
import { BotanicalPixelDispersion } from "./examples/botanical";
import { feedback } from "../sound-provider";

const controls = {
  tilt: ["Tilt", 2, 26, 1],
  tile: ["Tile size", 3, 12, 1],
  radius: ["Radius", 30, 160, 5],
  force: ["Force", 10, 100, 5],
  stiffness: ["Stiffness", 60, 450, 10],
  damping: ["Damping", 8, 40, 1],
} as const;
type Param = keyof typeof controls;
const defaults = { tilt: 12, tile: 5, radius: 90, force: 60, stiffness: 230, damping: 21 };
type Example = "ticket" | "botanical";
const knobs: Record<Example, Param[]> = {
  ticket: ["tilt", "stiffness", "damping"],
  botanical: ["tile", "radius", "force"],
};
export function Playground({ sources }: { sources: Record<Example, string> }) {
  const [kind, setKind] = useState<Example>("ticket");
  const [settings, setSettings] = useState(defaults);
  const [replay, setReplay] = useState(0);
  const [code, setCode] = useState(false);
  const [copied, setCopied] = useState("");
  const [fallback, setFallback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ticket = kind === "ticket";
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const item = params.get("item") === "botanical" ? "botanical" : "ticket";
    const values = { ...defaults };
    for (const key of knobs[item]) {
      const [, min, max, step] = controls[key],
        value = Number(params.get(key));
      if (Number.isInteger(value) && value >= min && value <= max && (value - min) % step === 0)
        values[key] = value;
    }
    setKind(item);
    setSettings(values);
    return () => clearTimeout(timer.current);
  }, []);
  function update(item: Example, values: typeof defaults) {
    setKind(item);
    setSettings(values);
    setCopied("");
    setFallback("");
    const url = new URL(location.href);
    url.search = "?item=" + item;
    for (const key of knobs[item]) url.searchParams.set(key, String(values[key]));
    history.replaceState(history.state, "", url);
  }
  function choose(item: Example) {
    if (item !== kind) track("playground_selected", { component: item });
    update(item, defaults);
    setReplay((n) => n + 1);
    feedback("select");
  }
  const name = ticket ? "LakeTicket" : "BotanicalPixelDispersion";
  const args = knobs[kind].map((k) => k + "={" + settings[k] + "}").join(" ");
  const usage = "<" + name + " " + args + " replay={1} />";
  const src = sources[kind] + "\nexport default function Example() {\n  return " + usage + ";\n}\n";
  async function copy(value: string, label: string) {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      track("playground_copied", { component: kind, type: label });
      setFallback("");
      feedback("copied");
      timer.current = setTimeout(() => setCopied(""), 1900);
    } catch {
      setFallback(value);
      setCopied("");
      feedback("error");
    }
  }
  return (
    <>
      <div className="tool-line">
        <div className="choices" role="group" aria-label="Component">
          <button
            aria-pressed={ticket}
            onClick={() => {
              if (!ticket) choose("ticket");
            }}
          >
            <Ticket />
            Ticket
          </button>
          <button
            aria-pressed={!ticket}
            onClick={() => {
              if (ticket) choose("botanical");
            }}
          >
            <Flower2 />
            Pixels
          </button>
        </div>
        <button onClick={() => copy(location.href, "Link")} aria-label="Copy share link">
          {copied === "Link" ? <Check /> : <Link2 />}
          {copied === "Link" ? "Copied" : "Share"}
        </button>
      </div>
      <div className="bench play-area">
        <div className={ticket ? "ticket-space" : "pixel-space"}>
          {ticket ? (
            <LakeTicket {...settings} replay={replay} />
          ) : (
            <BotanicalPixelDispersion {...settings} replay={replay} />
          )}
        </div>
        <div className="play-hint">
          <span className="motion-reduce:hidden">
            {ticket
              ? "Move over the ticket or press Replay."
              : "Tap or brush the petals to scatter them."}
          </span>
          <span className="motion-safe:hidden">
            {ticket ? "Motion reduced. Copy the settings below." : "Tap to invert the petals."}
          </span>

          <button
            onClick={() => {
              setReplay((n) => n + 1);
              feedback("select");
            }}
          >
            <RotateCw />
            Replay
          </button>
        </div>
      </div>
      <div className="tool-line">
        <h2>Motion</h2>
        <button onClick={() => choose(kind)}>
          <RotateCcw />
          Reset
        </button>
      </div>
      {knobs[kind].map((key) => {
        const [title, min, max, step] = controls[key];
        return (
          <label key={key} className="dial">
            <span>{title}</span>
            <input
              type="range"
              aria-label={title}
              min={min}
              max={max}
              step={step}
              value={settings[key]}
              onChange={(e) => update(kind, { ...settings, [key]: Number(e.target.value) })}
              onPointerUp={() => setReplay((n) => n + 1)}
              onKeyUp={() => setReplay((n) => n + 1)}
            />
            <output>
              {settings[key]}
              {key === "tilt"
                ? "°"
                : key === "force"
                  ? "%"
                  : key === "tile" || key === "radius"
                    ? "px"
                    : ""}
            </output>
          </label>
        );
      })}
      <div className="tool-line code-line">
        <button onClick={() => setCode(!code)} aria-expanded={code}>
          <Code2 />
          {code ? "Hide source" : "View source"}
        </button>
        <button className="solid" onClick={() => copy(src, "Code")}>
          {copied === "Code" ? <Check /> : <Copy />}
          {copied === "Code" ? "Copied" : "Copy code"}
        </button>
      </div>
      <p className="caption">
        {ticket ? "Requires React and framer-motion." : "Requires React."}
        {ticket ? (
          <>
            {" "}
            Save{" "}
            <a download href="/dal-lake-compact.webp">
              the lake image
            </a>{" "}
            in your public folder.
          </>
        ) : (
          <>
            {" "}
            Save{" "}
            <a download href="/flourish-flower.webp">
              the flower image
            </a>{" "}
            in your public folder.{" "}
            <a
              href="https://flourish-ui.vercel.app/components/botanical-pixel-dispersion"
              target="_blank"
              rel="noreferrer"
            >
              Original component ↗
            </a>
          </>
        )}
      </p>
      {fallback && (
        <textarea
          className="manual-copy"
          aria-label="Copy manually"
          readOnly
          value={fallback}
          onFocus={(e) => e.target.select()}
        />
      )}
      {code && (
        <pre tabIndex={0} data-lenis-prevent>
          <code>{src}</code>
        </pre>
      )}
    </>
  );
}
