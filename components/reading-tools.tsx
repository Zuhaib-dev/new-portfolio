"use client";

import { useState, useEffect, useRef } from "react";
import { Check, Link2, ALargeSmall } from "lucide-react";
import { feedback } from "./sound-provider";

export function ReadingTools() {
  const [status, setStatus] = useState("");
  const [large, setLarge] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      setStatus("Copied");
      feedback("copied");
    } catch {
      setStatus("Copy failed");
      feedback("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2200);
  }
  return (
    <div className="reading-tools">
      <button
        aria-label="Larger article text"
        aria-pressed={large}
        title="Larger article text"
        onClick={() => {
          setLarge(!large);
          feedback("select");
        }}
      >
        <ALargeSmall size={18} />
      </button>
      <button onClick={copy} aria-live="polite">
        {status === "Copied" ? <Check size={15} /> : <Link2 size={15} />}
        {status || "Copy link"}
      </button>
    </div>
  );
}
