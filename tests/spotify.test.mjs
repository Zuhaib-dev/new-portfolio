import assert from "node:assert/strict";
import test from "node:test";
import { getListenBrainzTrack } from "../lib/listenbrainz.ts";

const song = (title, id) => ({
  listened_at: 123456,
  track_metadata: {
    track_name: title,
    artist_name: "Artist",
    release_name: "Record",
    additional_info: {
      music_service: "spotify.com",
      spotify_id: "https://open.spotify.com/track/" + id.repeat(22),
    },
  },
});

test("public Spotify card distinguishes live playback from history and skips duplicate tracks", async (t) => {
  let live = true;
  const one = song("First", "A"),
    two = song("Second", "B");
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.startsWith("https://open.spotify.com/oembed?"))
      return Response.json({ thumbnail_url: "https://image-cdn-ak.spotifycdn.com/image/test" });
    assert.equal(options.cache, "no-store");
    assert.ok(url.startsWith("https://api.listenbrainz.org/1/user/A%20B/"));
    return Response.json({
      payload: { listens: url.endsWith("playing-now") ? (live ? [one] : []) : [one, one, two] },
    });
  });
  const track = await getListenBrainzTrack("A B");
  assert.equal(track.isPlaying, true);
  assert.equal(track.title, "First");
  assert.equal(track.previous.title, "Second");
  assert.equal(track.albumImageUrl, "https://image-cdn-ak.spotifycdn.com/image/test");
  live = false;
  const recent = await getListenBrainzTrack("A B");
  assert.equal(recent.isPlaying, false);
  assert.equal(recent.title, "First");
  assert.equal(recent.listenedAt, 123456);
});

test("unavailable live feed and untrusted URLs never turn history into live playback", async (t) => {
  const listen = song("Song", "B");
  listen.track_metadata.additional_info = {
    music_service: "spotify.com",
    origin_url: "https://example.org/track/abc",
  };
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("playing-now")) throw new Error("offline");
    return Response.json({ payload: { listens: [listen] } });
  });
  const track = await getListenBrainzTrack("A");
  assert.equal(track.isPlaying, false);
  assert.equal(track.albumImageUrl, "");
  assert.equal(track.previous, null);
  assert.equal(track.songUrl, "https://open.spotify.com/search/Song%20Artist");
});

test("empty or offline feeds leave the player idle", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  assert.equal(await getListenBrainzTrack("A"), null);
});
