"use client";
import { track } from "@/lib/analytics";
import { usePathname } from "next/navigation";

import { useState, useEffect, useRef } from "react";
import { Check, Link2, ALargeSmall } from "lucide-react";
import { feedback } from "./sound-provider";

export function ReadingTools() {
  const [status, setStatus] = useState("");
  const [large, setLarge] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pathname = usePathname();
  useEffect(() => {
    const article = document.querySelector(".blog-article article");
    if (!article) return;
    let last = 0;
    let frame = 0;
    function measure() {
      frame = 0;
      const rect = article!.getBoundingClientRect();
      if (!rect.height) return;
      const depth = ((innerHeight - rect.top) / rect.height) * 100;
      const percent = depth >= 99 ? 100 : Math.floor(depth / 25) * 25;
      if (percent <= last) return;
      last = percent;
      track("article_progress", { percent, article: pathname });
    }
    const schedule = () => { frame ||= requestAnimationFrame(measure); };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      track("article_shared");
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
