"use client";

import { useEffect, useState } from "react";
import { play, setEnabled, setVolume, unlock, stopAll } from "@anaarsonist/ruido";
import { WebHaptics } from "web-haptics";
import { Volume2, VolumeX } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const preference = "portfolio-feedback";
const gainLevel = 0.325 * 1.35;
const cueEvent = "portfolio:cue";

const effects = {
  select: { sound: "select", pulse: "selection" },
  section: { sound: "open", pulse: "selection", emphasis: "subtle" },
  expand: { sound: "open", pulse: "light", emphasis: "subtle" },
  collapse: { sound: "close", pulse: "soft", emphasis: "subtle" },
  toggle: { sound: "toggle", pulse: "rigid" },
  copied: { sound: "success", pulse: "success", emphasis: "subtle" },
  success: { sound: "success", pulse: "success" },
  error: { sound: "error", pulse: "error" },
} as const;

type Cue = keyof typeof effects;
export function feedback(name: Cue) {
  window.dispatchEvent(new CustomEvent(cueEvent, { detail: name }));
}

function readPreference() {
  try {
    return localStorage.getItem(preference) !== "off";
  } catch {
    return true;
  }
}

export function useFeedback() {
  const [enabled, updateEnabled] = useState(true);
  useEffect(() => {
    const sync = (event: Event) => updateEnabled((event as CustomEvent<boolean>).detail);
    updateEnabled(readPreference());
    window.addEventListener(preference, sync);
    return () => window.removeEventListener(preference, sync);
  }, []);

  function toggle() {
    try {
      localStorage.setItem(preference, enabled ? "off" : "on");
    } catch {
      // Keep the choice for this session when storage is unavailable.
    }
    updateEnabled(!enabled);
    window.dispatchEvent(new CustomEvent(preference, { detail: !enabled }));
  }

  return { enabled, toggle };
}

export function FeedbackToggle() {
  const { enabled, toggle } = useFeedback();
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <DropdownMenuItem data-feedback-toggle onSelect={toggle}>
      <Icon size={15} className="mr-2" /> Sound &amp; haptics
      <span className="ml-auto text-xs text-muted-foreground">{enabled ? "On" : "Off"}</span>
    </DropdownMenuItem>
  );
}

export default function SoundProvider() {
  useEffect(() => {
    let enabled = readPreference();
    const haptics = new WebHaptics();
    setEnabled(enabled);
    setVolume(gainLevel);

    function emit(name: Cue) {
      const effect = effects[name];
      if (!enabled || !effect) return;
      play(effect.sound, { emphasis: "emphasis" in effect ? effect.emphasis : "normal" });
      void haptics.trigger(effect.pulse).catch(() => {});
    }

    function handleClick(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const target = event.target.closest("summary,button,a");
      if (!target || target.matches(":disabled")) return;
      if (target.matches("summary"))
        emit(target.parentElement?.hasAttribute("open") ? "collapse" : "expand");
      else if (
        target.matches(".section-index a,.article-outline a,.view-all,[aria-label='Scroll to top']")
      )
        emit("section");
      else if (target.matches(".collection-filters button,.bloom")) emit("select");
      else if (target.matches(".lake-pause")) emit("toggle");
    }
    const cue = (event: Event) => emit((event as CustomEvent<Cue>).detail);
    function change(event: Event) {
      enabled = (event as CustomEvent<boolean>).detail;
      setEnabled(enabled);
      if (enabled)
        void unlock().then((ok) => {
          if (ok) emit("toggle");
        });
      else {
        stopAll();
        haptics.cancel();
      }
    }
    window.addEventListener("click", handleClick, true);
    window.addEventListener(preference, change);
    window.addEventListener(cueEvent, cue);
    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener(preference, change);
      window.removeEventListener(cueEvent, cue);
      stopAll();
      haptics.destroy();
    };
  }, []);
  return null;
}
