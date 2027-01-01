"use client";
import { track } from "@/lib/analytics";

import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { sceneImage } from "@/hooks/use-appearance";

export { ThemeProvider } from "next-themes";

type Theme = "light" | "dark";
let active: { transition: ViewTransition; target: Theme } | undefined;

function nextTheme(): Theme {
  const dark = active
    ? active.target === "dark"
    : document.documentElement.classList.contains("dark");
  return dark ? "light" : "dark";
}

// Start loading on intent, so a first visit still downloads just one landscape.
export function prepareThemeCover(theme = nextTheme()) {
  const cover = document.querySelector(".landscape.winter");
  if (!cover || cover.getBoundingClientRect().bottom <= 0) return;
  const scene = document.documentElement.dataset.cover === "dal-lake" ? "dal-lake" : "ladakh";
  const image = new Image();
  image.src = sceneImage(scene, theme === "dark");
  return image;
}

export function useThemeSwitch() {
  const { setTheme } = useTheme();

  return useCallback(() => {
    const target = nextTheme();
    track("theme_changed", { theme: target });
    const root = document.documentElement;
    if (active) {
      // A second tap wins even if the first snapshot is still being prepared.
      active.transition.skipTransition();
      active = undefined;
      delete root.dataset.themeWipe;
      setTheme(target);
      return;
    }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(target);
      return;
    }

    const image = prepareThemeCover(target);
    root.dataset.themeWipe = target;
    const transition = document.startViewTransition(async () => {
      // Never hold the UI waiting for a slow or unavailable cover.
      if (image && !image.complete) {
        await Promise.race([
          image.decode().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 120)),
        ]);
      }
      if (active?.transition === transition) flushSync(() => setTheme(target));
    });
    active = { transition, target };
    // Skipping a view transition rejects ready, even when the update succeeds.
    void transition.ready.catch(() => {});
    const finish = () => {
      if (active?.transition !== transition) return;
      active = undefined;
      delete root.dataset.themeWipe;
    };
    void transition.finished.then(finish, finish);
  }, [setTheme]);
}
