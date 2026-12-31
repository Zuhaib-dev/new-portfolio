"use client";

import { useSyncExternalStore } from "react";

export const scenes = {
  ladakh: { title: "Ladakh", night: "/ladakh-night.webp", day: "/ladakh-day.webp" },
  "dal-lake": { title: "Dal Lake", night: "/dal-lake.webp", day: "/dal-lake-morning.webp" },
} as const;
export type Scene = keyof typeof scenes;

export function sceneImage(scene: Scene, dark: boolean) {
  const src = dark ? scenes[scene].night : scenes[scene].day;
  return matchMedia("(max-width: 520px), (max-resolution: 1dppx)").matches
    ? src.replace(".webp", "-compact.webp")
    : src;
}

// A single store per preference keeps the cover, menu and other tabs in sync.
export function preference<T extends string>(key: string, initial: T, options: readonly T[]) {
  let temporary: T | undefined;
  function read() {
    if (temporary !== undefined) return temporary;
    try {
      const saved = localStorage.getItem(key) as T;
      return options.includes(saved) ? saved : initial;
    } catch {
      return initial;
    }
  }
  function subscribe(notify: () => void) {
    const storage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) notify();
    };
    window.addEventListener(key, notify);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(key, notify);
      window.removeEventListener("storage", storage);
    };
  }
  function save(value: T) {
    try {
      localStorage.setItem(key, value);
      temporary = undefined;
    } catch {
      temporary = value;
    }
    window.dispatchEvent(new Event(key));
  }
  return function usePreference() {
    return [useSyncExternalStore(subscribe, read, () => initial), save] as const;
  };
}

export const useScene = preference<Scene>("portfolio-cover", "ladakh", ["ladakh", "dal-lake"]);
export const useSnow = preference("portfolio-snow", "on", ["on", "off"] as const);
export const useShortcuts = preference("portfolio-shortcuts", "on", ["on", "off"] as const);
