"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const preference = "portfolio-feedback";
const clickGain = 0.25 * 1.3;

function readPreference() {
  try {
    return localStorage.getItem(preference) !== "off";
  } catch {
    return true;
  }
}

export function useFeedback() {
  const [enabled, setEnabled] = useState(true);
  useEffect(() => setEnabled(readPreference()), []);

  function toggle() {
    try {
      localStorage.setItem(preference, enabled ? "off" : "on");
    } catch {
      // Keep the choice for this session when storage is unavailable.
    }
    setEnabled(!enabled);
    window.dispatchEvent(new CustomEvent(preference, { detail: !enabled }));
  }

  return {enabled, toggle};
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
    let context: AudioContext | undefined;
    let buffer: AudioBuffer | undefined;
    let enabled = readPreference();

    // One short, filtered noise burst. Change the pitch for disclosure and navigation.
    function tap(frequency: number, duration: number) {
      if (!enabled) return;
      try {
        navigator.vibrate?.(duration);
      } catch {
        // Vibration depends on device support and permission.
      }
      try {
        const audio = (context ??= new AudioContext());
        if (audio.state === "suspended") void audio.resume().catch(() => {});
        if (!buffer) {
          buffer = audio.createBuffer(1, Math.floor(0.006 * audio.sampleRate), audio.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) {
            samples[i] = (2 * Math.random() - 1) * Math.exp(-i / 25);
          }
        }
        const filter = audio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = frequency;
        filter.Q.value = 8;
        const gain = audio.createGain();
        gain.gain.value = clickGain;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(filter).connect(gain).connect(audio.destination);
        source.onended = () => {
          source.disconnect();
          filter.disconnect();
          gain.disconnect();
        };
        source.start();
      } catch {
        // Web Audio may be blocked. Controls still work.
      }
    }

    function handleClick(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const target = event.target.closest(
        'button,a,summary,[role="button"],[role="menuitem"],[role="tab"],[cmdk-item]',
      );
      if (!target || target.matches('[disabled],[aria-disabled="true"],[data-feedback-toggle]'))
        return;
      if (target.matches("summary")) {
        tap(target.parentElement?.hasAttribute("open") ? 2500 : 4900, 10);
      } else if (target.matches("a")) {
        tap(3400, 7);
      } else {
        tap(4000, 8);
      }
    }
    function change(event: Event) {
      enabled = (event as CustomEvent<boolean>).detail;
      if (enabled) tap(4600, 10);
    }
    window.addEventListener("click", handleClick, true);
    window.addEventListener(preference, change);
    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener(preference, change);
      void context?.close();
    };
  }, []);
  return null;
}
