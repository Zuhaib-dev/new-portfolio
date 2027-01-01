"use client";
import { track } from "@/lib/analytics";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const phonetic = "zoo-HAYB rah-SHEED";

export default function NamePronunciation() {
  const container = useRef<HTMLSpanElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "error">("idle");
  const [dismissed, setDismissed] = useState(false);
  const playing = state === "playing";

  useEffect(() => {
    const clip = audio.current;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape" && container.current?.matches(":hover, :focus-within")) {
        setDismissed(true);
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => {
      clip?.pause();
      document.removeEventListener("keydown", dismiss);
    };
  }, []);

  async function toggle() {
    const clip = audio.current;
    if (!clip) return;
    setDismissed(false);
    if (!clip.paused) {
      clip.pause();
      clip.currentTime = 0;
      return;
    }
    if (clip.error) clip.load();
    try {
      await clip.play();
      track("pronunciation_played");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setState("error");
    }
  }

  return (
    <span
      ref={container}
      className="pronunciation"
      data-state={state}
      data-dismissed={dismissed || undefined}
      onPointerEnter={() => setDismissed(false)}
    >
      <button
        type="button"
        aria-label={playing ? "Stop pronunciation" : "Pronounce Zuhaib Rashid"}
        aria-describedby="name-phonetic"
        onClick={toggle}
        onFocus={() => setDismissed(false)}
        onBlur={() => {
          if (state === "error") setState("idle");
        }}
      >
        <Volume2 size={19} strokeWidth={1.7} aria-hidden />
        <span className="name-wave" aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <span id="name-phonetic" role="tooltip">
        {phonetic}
        {state === "error" && <span role="status">Audio unavailable</span>}
      </span>
      <audio
        ref={audio}
        preload="none"
        src="/zuhaib-rashid.mp3"
        onPlaying={() => setState("playing")}
        onPause={() => setState("idle")}
        onEnded={() => setState("idle")}
        onError={() => setState("error")}
      />
    </span>
  );
}
