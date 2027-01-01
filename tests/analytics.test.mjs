import test from "node:test";
import assert from "node:assert/strict";
import { enquiryEvent, projectConfig } from "../lib/analytics-config.ts";

test("analytics requires production, a public project token and a cloud ingestion host", () => {
  const host = "https://us.i.posthog.com";
  const token = "phc_example";
  assert.deepEqual(projectConfig("production", token, host), { token, host });
  for (const env of ["preview", "development", undefined])
    assert.equal(projectConfig(env, token, host), null);
  assert.equal(projectConfig("production", "phx_private", host), null);
  assert.equal(projectConfig("production", undefined, host), null);
  assert.equal(projectConfig("production", token, host + ".example.com"), null);
});

test("successful enquiries can join a funnel without forwarding contact details", () => {
  const visitor = crypto.randomUUID();
  const session = crypto.randomUUID();
  const headers = new Headers({
    "x-analytics-visitor": visitor,
    "x-analytics-session": session,
    "x-forwarded-for": "192.0.2.1",
    "referer": "https://example.com/?email=visitor@example.com",
  });
  assert.deepEqual(enquiryEvent(headers), {
    event: "enquiry_sent",
    distinct_id: visitor,
    properties: { $session_id: session, $geoip_disable: true, $process_person_profile: false },
  });
  for (const signal of ["dnt", "sec-gpc"]) {
    headers.set(signal, "1");
    assert.equal(enquiryEvent(headers), null);
    headers.delete(signal);
  }
  headers.set("x-analytics-visitor", "visitor@example.com");
  assert.equal(enquiryEvent(headers), null);
  assert.equal(enquiryEvent(new Headers()), null);
});
