import assert from "node:assert/strict";
import test from "node:test";
import { getProductionPreview } from "../lib/spotify-preview.ts";

function mode(t, value) {
  const before = process.env.NODE_ENV;
  process.env.NODE_ENV = value;
  t.after(() => {
    if (before === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = before;
  });
}

test("production never calls its own preview endpoint", async (t) => {
  mode(t, "production");
  const request = t.mock.method(globalThis, "fetch", async () => {
    throw Error("unexpected fetch");
  });
  assert.equal(await getProductionPreview(), undefined);
  assert.equal(request.mock.callCount(), 0);
});

test("a dropped connection retries once, while an idle player and rate limits stop immediately", async (t) => {
  mode(t, "development");
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    if (calls === 1) throw new Error("timeout");
    if (calls === 2) return Response.json({ hasTrack: false });
    return new Response(null, { status: 429 });
  });
  assert.equal(await getProductionPreview(), null);
  assert.equal(calls, 2);
  assert.equal(await getProductionPreview(), undefined);
  assert.equal(calls, 3);
});

test("local preview accepts only public Spotify metadata and forwards no credentials", async (t) => {
  mode(t, "development");
  const song = {
    title: "Example",
    artist: "Artist",
    album: "Album",
    albumImageUrl: "https://i.scdn.co/image/example",
    songUrl: "https://open.spotify.com/track/" + "A".repeat(22),
    listenedAt: null,
  };
  const track = {
    ...song,
    source: "spotify",
    service: "spotify",
    hasTrack: true,
    isPlaying: true,
    previous: { ...song, title: "Previous", listenedAt: 123456 },
  };
  let payload = { ...track, privateField: "hidden" };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://zuhaib-dev.vercel.app/api/spotify");
    assert.equal(options.credentials, "omit");
    assert.equal(options.headers, undefined);
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    return Response.json(payload);
  });
  assert.deepEqual(await getProductionPreview(), track);
  for (const change of [
    { source: "listenbrainz" },
    { songUrl: "https://example.com/" },
    { albumImageUrl: "https://i.scdn.co.example.com/test" },
    { previous: { ...song, songUrl: "javascript:test" } },
    { isPlaying: "true" },
  ]) {
    payload = { ...track, ...change };
    assert.equal(await getProductionPreview(), undefined);
  }
});
