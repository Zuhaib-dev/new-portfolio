import type { PostHog } from "posthog-js";
import { analyticsProject } from "./analytics-config";

let client: PostHog | undefined;
let allowed = false;

export function analyticsBlocked() {
  return navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export async function setAnalytics(enabled: boolean) {
  allowed = enabled && !!analyticsProject && !analyticsBlocked();
  if (!allowed || !analyticsProject) {
    client?.opt_out_capturing();
    return;
  }
  if (client) {
    if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false });
    return;
  }

  const { default: posthog } = await import("posthog-js");
  if (!allowed || client) return;
  client = posthog.init(analyticsProject.token, {
    api_host: analyticsProject.host,
    defaults: "2026-08-30",
    capture_pageview: "history_change",
    capture_pageleave: true,
    persistence: "localStorage",
    person_profiles: "never",
    respect_dnt: true,
    autocapture: {
      dom_event_allowlist: ["click"],
      element_allowlist: ["button", "a"],
      css_selector_ignorelist: ["form", ".palette", ".analytics-choice"],
    },
    mask_all_text: true,
    mask_all_element_attributes: true,
    mask_personal_data_properties: true,
    disable_capture_url_hashes: true,
    capture_heatmaps: true,
    rageclick: true,
    capture_exceptions: false,
    capture_performance: false,
    disable_surveys: true,
    enable_recording_console_log: false,
    session_recording: {
      blockSelector: "form, .palette, .post-filters, .analytics-choice",
      maskAllInputs: true,
      recordBody: false,
      recordHeaders: false,
      maskCapturedNetworkRequestFn: () => null,
    },
  });
  if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false });
}

type EventName =
  | "email_clicked" | "phone_clicked" | "email_copied" | "cli_copied"
  | "resume_download_clicked" | "resume_opened" | "project_link_clicked"
  | "spotify_clicked" | "pronunciation_played" | "theme_changed" | "cover_changed"
  | "command_menu_opened" | "command_selected" | "shortcut_used"
  | "hire_option_selected" | "lab_checkout" | "lab_report_downloaded"
  | "playground_selected" | "playground_copied" | "article_progress" | "article_shared";

export function track(event: EventName, data?: Record<string, string | number>) {
  if (!allowed || !client) return;
  try {
    client.capture(event, data);
  } catch {
    // A blocked tracker must never interrupt an interaction.
  }
}

export function enquiryHeaders(): Record<string, string> {
  if (allowed && client && !client.has_opted_out_capturing()) {
    return {
      "x-analytics-visitor": client.get_distinct_id(),
      "x-analytics-session": client.get_session_id(),
    };
  }
  return {};
}

export function trackLink(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || (event.type === "auxclick" && event.button !== 1)) return;
  const project = link.closest<HTMLElement>("[data-project]")?.dataset.project;
  if (project && link.dataset.destination) {
    track("project_link_clicked", { project, destination: link.dataset.destination });
  } else if (link.protocol === "mailto:") track("email_clicked");
  else if (link.protocol === "tel:") track("phone_clicked");
  else if (link.pathname === "/Zuhaib-Rashid-Resume.pdf") {
    track(link.hasAttribute("download") ? "resume_download_clicked" : "resume_opened");
  } else if (link.hostname === "open.spotify.com") {
    track("spotify_clicked", { slot: link.classList.contains("previous-song") ? "previous" : "main" });
  }
}
