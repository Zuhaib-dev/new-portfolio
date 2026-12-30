import type { getListenBrainzTrack } from "./listenbrainz";
import type { SpotifyActivity } from "./spotify";

export type Playback = NonNullable<
  SpotifyActivity | Awaited<ReturnType<typeof getListenBrainzTrack>>
>;
type Song = NonNullable<Playback["previous"]>;

function sameSong(a: Song, b: Song) {
  return a.songUrl === b.songUrl || (a.title === b.title && a.artist === b.artist);
}

// Keep only the public song fields, without nesting previous responses.
function observedSong(track: Playback, at: number) {
  const { title, artist, album, songUrl, albumImageUrl } = track;
  return { title, artist, album, songUrl, albumImageUrl, listenedAt: Math.floor(at / 1000) };
}

const sessionKey = "portfolio:playback:v1";

// Only restore public track metadata. Never trust a stored link or artwork URL.
function validSong(song: Song | null) {
  return (
    song &&
    typeof song.title === "string" &&
    typeof song.artist === "string" &&
    typeof song.album === "string" &&
    typeof song.songUrl === "string" &&
    /^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]{22}$/.test(song.songUrl) &&
    Number.isSafeInteger(song.listenedAt) &&
    "albumImageUrl" in song &&
    typeof song.albumImageUrl === "string" &&
    (!song.albumImageUrl ||
      /^https:\/\/(?:i\.scdn\.co|image-cdn-(?:ak|fa)\.spotifycdn\.com)\//.test(song.albumImageUrl))
  );
}

// The live player can change before the history feed records a skip.
// Warm servers share observations. A tab can carry them across a reload.
export function createPlaybackHistory(getStorage?: () => Storage) {
  let last: ReturnType<typeof observedSong> | undefined;
  let before: Song | null = null;
  let seenAt = 0;
  let storage: Storage | undefined;
  try {
    storage = getStorage?.();
    const saved = storage?.getItem(sessionKey);
    if (saved) {
      const pair = JSON.parse(saved);
      if (Number.isFinite(pair.seenAt) && validSong(pair.last)) {
        seenAt = pair.seenAt;
        last = observedSong(pair.last, seenAt);
        if (validSong(pair.before) && !sameSong(last, pair.before))
          before = observedSong(pair.before, pair.before.listenedAt * 1000);
      }
    }
  } catch {
    // Private browsers can block session storage.
  }

  function persist() {
    if (!storage) return;
    try {
      if (last) storage.setItem(sessionKey, JSON.stringify({ last, before, seenAt }));
      else storage.removeItem(sessionKey);
    } catch {
      storage = undefined;
    }
  }

  return function reconcile(input: Playback, now = Date.now()): Playback {
    // After a gap we may have missed entire songs. Use the provider's history again.
    if (last && (now - seenAt > 60_000 || now < seenAt)) {
      last = undefined;
      before = null;
      persist();
    }

    let prior = input.previous;
    if (prior && sameSong(input, prior)) prior = null;
    if (last) {
      if (!input.isPlaying && (input.listenedAt ?? 0) <= last.listenedAt) {
        // A pause or slower fallback feed must not roll both rows back.
        return { ...input, ...last, previous: before };
      }
      const observed = sameSong(input, last) ? before : last;
      if (
        observed &&
        !sameSong(input, observed) &&
        (observed.listenedAt ?? 0) >= (prior?.listenedAt ?? 0)
      ) {
        prior = observed;
      }
    }
    if (input.isPlaying) {
      last = observedSong(input, now);
      before = prior;
      seenAt = now;
      persist();
    } else if (last && !sameSong(input, last)) {
      last = undefined;
      before = null;
      persist();
    }
    return { ...input, previous: prior };
  };
}
