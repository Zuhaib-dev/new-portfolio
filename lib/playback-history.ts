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

// The live player can change before the history feed records a skip.
// Warm servers share observations. The browser bridges server instance changes.
export function createPlaybackHistory() {
  let last: ReturnType<typeof observedSong> | undefined;
  let before: Song | null = null;
  let seenAt = 0;

  return function reconcile(input: Playback, now = Date.now()): Playback {
    // After a gap we may have missed entire songs. Use the provider's history again.
    if (now - seenAt > 60_000 || now < seenAt) {
      last = undefined;
      before = null;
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
    } else if (last && !sameSong(input, last)) {
      last = undefined;
      before = null;
    }
    return { ...input, previous: prior };
  };
}
