// Public browser configuration. Keep preview builds and local development out of production data.
export function projectConfig(environment: string | undefined, token?: string, host?: string) {
  if (environment !== "production" || !token || !/^phc_[a-zA-Z0-9_-]+$/.test(token)) return null;
  if (host !== "https://us.i.posthog.com" && host !== "https://eu.i.posthog.com") return null;
  return { token, host };
}

export const analyticsProject = projectConfig(
  process.env.NODE_ENV === "production" ? process.env.NEXT_PUBLIC_ANALYTICS_ENV : undefined,
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
  process.env.NEXT_PUBLIC_POSTHOG_HOST,
);

// Never attach form fields, IP addresses, or request URLs to a conversion.
export function enquiryEvent(headers: Headers) {
  if (headers.get("dnt") === "1" || headers.get("sec-gpc") === "1") return null;
  const id = headers.get("x-analytics-visitor");
  const session = headers.get("x-analytics-session");
  const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
  if (!id || !session || !uuid.test(id) || !uuid.test(session)) return null;
  return {
    event: "enquiry_sent",
    distinct_id: id,
    properties: { $session_id: session, $geoip_disable: true, $process_person_profile: false },
  };
}
