import test from "node:test";
import assert from "node:assert/strict";
import { createPlaybackHistory } from "../lib/playback-history.ts";

function song(title, listenedAt = null) {
  return {
    title,
    artist: "Artist",
    album: "Record",
    songUrl: "https://open.spotify.com/track/" + title.repeat(22),
    albumImageUrl: "",
    listenedAt,
  };
}
function live(title, previous = song("Z", 50)) {
  return {
    ...song(title),
    isPlaying: true,
    source: "spotify",
    service: "spotify",
    hasTrack: true,
    previous,
  };
}

test("a skipped song replaces stale recent history and retains its link across polls", () => {
  const update = createPlaybackHistory();
  assert.equal(update(live("A"), 100000).previous.title, "Z");
  const next = update(live("B"), 105000);
  assert.deepEqual(next.previous, song("A", 100));
  assert.deepEqual(update(live("B"), 110000).previous, next.previous);
  assert.deepEqual(update(live("B", null), 115000).previous, next.previous);
  assert.deepEqual(update(live("C"), 120000).previous, song("B", 115));
  assert.deepEqual(update(live("A"), 125000).previous, song("C", 120));
});

test("the same recording never becomes its own previous track", () => {
  const update = createPlaybackHistory();
  assert.equal(update(live("A", song("A", 99)), 100000).previous, null);
  update(live("B"), 105000);
  const alternate = { ...live("B"), songUrl: song("C").songUrl };
  assert.equal(update(alternate, 110000).previous.title, "A");
  assert.equal(update(alternate, 115000).previous.title, "A");
});

test("pause and resume cannot roll back history or invent a skip", () => {
  const update = createPlaybackHistory();
  update(live("A"), 100000);
  update(live("B"), 105000);
  const paused = update({ ...live("Z"), listenedAt: 50, isPlaying: false }, 110000);
  assert.equal(paused.isPlaying, false);
  assert.equal(paused.title, "B");
  assert.equal(paused.previous.title, "A");
  assert.equal(update(live("B"), 115000).previous.title, "A");
  assert.equal(update(live("C"), 120000).previous.title, "B");
});

test("a more recent reported play fills a gap and old sessions expire", () => {
  const update = createPlaybackHistory();
  update(live("A"), 100000);
  assert.equal(update(live("C", song("B", 103)), 105000).previous.title, "B");
  assert.equal(update(live("C"), 110000).previous.title, "B");
  assert.equal(update(live("D", song("F", 101)), 180000).previous.title, "F");
});

test("a browser keeps the observed transition when another server has stale history", () => {
  const browser = createPlaybackHistory(),
    server = createPlaybackHistory(),
    cold = createPlaybackHistory();
  browser(server(live("A"), 100000), 100500);
  const next = browser(cold(live("B"), 105000), 105500);
  assert.equal(next.previous.title, "A");
  assert.equal(browser(server(live("B"), 110000), 110500).previous.title, "A");
  assert.equal(browser(cold(live("B"), 115000), 115500).previous.title, "A");
});

test("a delayed fallback cannot replace a newer observed pair", () => {
  const update = createPlaybackHistory();
  update(live("A"), 100000);
  update(live("B"), 105000);
  const fallback = {
    ...live("Z"),
    source: "listenbrainz",
    isPlaying: false,
    listenedAt: 5,
    previous: song("Y", 4),
  };
  const idle = update(fallback, 110000);
  assert.equal(idle.title, "B");
  assert.equal(idle.previous.title, "A");
  assert.equal(idle.isPlaying, false);
  assert.equal(update(live("C"), 115000).previous.title, "B");
});
