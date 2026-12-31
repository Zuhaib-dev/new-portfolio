import assert from "node:assert/strict";
import test from "node:test";
import { createSpotifyReader } from "../lib/spotify.ts";

const song = (title, letter) => ({
  id: letter.repeat(22),
  type: "track",
  name: title,
  artists: [{ name: "Artist" }, { name: "Guest" }],
  album: { name: "Album", images: [{ url: "https://i.scdn.co/image/cover", width: 300 }] },
  private_field: "private data",
});
const first = song("First", "a"),
  second = song("Second", "b");
const history = [first, first, second].map((track) => ({
  track,
  played_at: "2026-01-01T00:00:00.000Z",
}));

function setup(t) {
  const state = {
    calls: [],
    current: { is_playing: true, item: first },
    history: { items: history },
    clock: 100000,
    status: 200,
    historyStatus: 200,
  };
  t.mock.method(Date, "now", () => state.clock);
  t.mock.method(console, "warn", () => {});
  t.mock.method(globalThis, "fetch", async (url, options) => {
    state.calls.push({ url, options });
    if (url === "https://accounts.spotify.com/api/token")
      return Response.json({ access_token: "token", expires_in: 3600 });
    if (state.status !== 200)
      return new Response(null, { status: state.status, headers: { "Retry-After": "60" } });
    if (url.endsWith("currently-playing"))
      return state.current ? Response.json(state.current) : new Response(null, { status: 204 });
    if (state.historyStatus !== 200)
      return new Response(null, {
        status: state.historyStatus,
        headers: { "Retry-After": "9386" },
      });
    return Response.json(state.history);
  });
  return { state, read: createSpotifyReader("client", "refresh") };
}

test("direct Spotify uses read-only PKCE tokens and exposes only song metadata", async (t) => {
  const { state, read } = setup(t);
  const [one, two] = await Promise.all([read(), read()]);
  assert.deepEqual(one, two);
  assert.equal(one.source, "spotify");
  assert.equal(one.isPlaying, true);
  assert.equal(one.title, "First");
  assert.equal(one.artist, "Artist, Guest");
  assert.equal(one.previous.title, "Second");
  assert.equal(one.albumImageUrl, "https://i.scdn.co/image/cover");
  assert.equal(one.songUrl, "https://open.spotify.com/track/" + first.id);
  assert.doesNotMatch(JSON.stringify(one), /private data|token|refresh/);
  assert.equal(state.calls.length, 3);
  const [auth, now, recent] = state.calls;
  assert.equal(auth.options.body.get("client_id"), "client");
  assert.equal(auth.options.body.get("refresh_token"), "refresh");
  assert.equal(auth.options.body.has("client_secret"), false);
  assert.equal(now.url, "https://api.spotify.com/v1/me/player/currently-playing");
  assert.equal(recent.url, "https://api.spotify.com/v1/me/player/recently-played?limit=8");
  assert.equal(now.options.headers.Authorization, "Bearer token");
  assert.ok(state.calls.every((c) => c.options.cache === "no-store"));
  state.clock += 5000;
  state.current.item = second;
  assert.equal((await read()).title, "Second");
  assert.equal(state.calls.length, 4);
});

test("pauses, local files and podcasts never indicate live music", async (t) => {
  const { state, read } = setup(t);
  for (const current of [
    null,
    { is_playing: false, item: second },
    { is_playing: true, item: { ...first, is_local: true } },
    { is_playing: true, item: { ...first, type: "episode" } },
  ]) {
    state.clock += 5000;
    state.current = current;
    const last = await read();
    assert.equal(last.title, "First");
    assert.equal(last.isPlaying, false);
    assert.equal(last.listenedAt, 1767225600);
  }
  state.clock += 120000;
  state.history.items = [];
  assert.equal(await read(), null);
});

test("denied or rate-limited Spotify requests allow fallback and recover automatically", async (t) => {
  const { state, read } = setup(t);
  for (const status of [403, 429]) {
    state.status = status;
    assert.equal(await read(), undefined);
    const count = state.calls.length;
    state.clock += 45000;
    assert.equal(await read(), undefined);
    assert.equal(state.calls.length, count);
    state.status = 200;
    state.clock += 16000;
    assert.equal((await read()).isPlaying, true);
    state.clock += 5000;
  }
});

test("expired access token is replaced and bad artwork is excluded", async (t) => {
  const { state, read } = setup(t);
  state.status = 401;
  assert.equal(await read(), undefined);
  state.status = 200;
  state.clock += 5000;
  state.current.item = { ...second, album: { images: [{ url: "https://example.org/art" }] } };
  assert.equal((await read()).albumImageUrl, "");
  assert.equal(state.calls.filter((c) => c.url.includes("api/token")).length, 2);
});

test("history quota does not interrupt current playback or resume polling history early", async (t) => {
  const { state, read } = setup(t);
  const historyCalls = () =>
    state.calls.filter(({ url }) => url.includes("recently-played")).length;
  state.historyStatus = 429;
  assert.equal((await read()).title, "First");
  state.clock += 5000;
  state.current.item = second;
  const next = await read();
  assert.equal(next.title, "Second");
  assert.equal(next.isPlaying, true);
  assert.equal(next.previous, null);
  state.clock += 5000;
  state.current.is_playing = false;
  const paused = await read();
  assert.equal(paused.title, "Second");
  assert.equal(paused.isPlaying, false);
  assert.equal(paused.listenedAt, 105);
  state.clock += 9_370_000;
  state.current.is_playing = true;
  state.historyStatus = 200;
  assert.equal((await read()).isPlaying, true);
  assert.equal(historyCalls(), 1);
  state.clock += 6000;
  assert.equal((await read()).previous.title, "First");
  assert.equal(historyCalls(), 2);
});

test("history is reused across live polls and refreshed after two minutes", async (t) => {
  const { state, read } = setup(t);
  await read();
  for (let i = 1; i < 24; i++) {
    state.clock += 5000;
    assert.equal((await read()).previous.title, "Second");
  }
  assert.equal(state.calls.filter((c) => c.url.includes("recently-played")).length, 1);
  state.clock += 5000;
  state.history.items = [];
  assert.equal((await read()).previous, null);
  assert.equal(state.calls.filter((c) => c.url.includes("recently-played")).length, 2);
});
