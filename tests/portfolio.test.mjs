import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projects } from "../lib/projects-data.ts";
import { visitCount, visitTotal } from "../lib/visits.ts";

test("every published project includes a case study and a project index entry", () => {
  const index = readFileSync(new URL("../public/projects/llms.txt", import.meta.url), "utf8");
  for (const item of projects) {
    assert.ok(item.content.includes("<h2>"), item.slug);
    assert.ok(index.includes("/projects/" + item.slug + ")"), item.slug);
    assert.doesNotMatch(item.content, /coming soon/i);
  }
});

test("the estimated baseline is fixed and increments only by recorded visits", () => {
  assert.deepEqual(visitTotal(0), { count: 18558, legacyEstimate: 18558, recorded: 0 });
  assert.equal(visitTotal(9).count, 18567);
});

test("a visit increments once and a read sends only the shared key", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(url);
    assert.equal(options.cache, "no-store");
    assert.equal(options.headers, undefined);
    return Response.json({ key: "home", value: "7" });
  });
  assert.equal(await visitCount(true, "home"), 7);
  assert.equal(await visitCount(false, "home"), 7);
  assert.deepEqual(calls, [
    "https://countapi.mileshilliard.com/api/v1/hit/home",
    "https://countapi.mileshilliard.com/api/v1/get/home",
  ]);
});

test("bad counter responses cannot fabricate or reset the total", async (t) => {
  let response;
  t.mock.method(globalThis, "fetch", async () => response);
  for (const payload of [
    { key: "home", value: -1 },
    { key: "other", value: 1 },
    { key: "home", value: [1] },
    { key: "home", value: "?" },
  ]) {
    response = Response.json(payload);
    await assert.rejects(visitCount(true, "home"));
  }
  response = Response.json({ error: "Key not found" }, { status: 404 });
  assert.equal(await visitCount(false, "home"), 0);
  response = Response.json({ error: "Offline" }, { status: 503 });
  await assert.rejects(visitCount(false, "home"));
});
