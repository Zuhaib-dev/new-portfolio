// Spotify history is already public on the owner's ListenBrainz profile.
// No playback control, audio, or private Spotify account data is requested.
type Listen = {
  listened_at?: number;
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    release_name?: string;
    additional_info?: { origin_url?: string; music_service?: string; spotify_id?: string };
  };
};

async function listens(username: string, live: boolean): Promise<Listen[]> {
  const endpoint = live ? "playing-now" : "listens?count=8";
  const url =
    "https://api.listenbrainz.org/1/user/" + encodeURIComponent(username) + "/" + endpoint;
  const request = () =>
    fetch(url, {
      headers: {
        "User-Agent": "ZuhaibRashidPortfolio/1.0 (https://zuhaib-dev.vercel.app)",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
  // Retry dropped connections once. Never repeat rate-limited requests.
  const response = await request().catch(request);
  if (!response.ok) return [];
  const data = await response.json();
  return Array.isArray(data.payload?.listens) ? data.payload.listens : [];
}

function spotifySong(listen: Listen) {
  const meta = listen.track_metadata;
  const title = meta?.track_name?.trim();
  const artist = meta?.artist_name?.trim();
  const info = meta?.additional_info;
  if (!title || !artist || !info) return null;
  // Rebuild the link from an ID. Never expose a URL supplied by a scrobbler.
  const id = [info.spotify_id, info.origin_url]
    .map(
      (value) =>
        value?.match(
          /^(?:spotify:track:|https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/)?([a-zA-Z0-9]{22})(?:\?.*)?$/,
        )?.[1],
    )
    .find(Boolean);
  if (!id && !/^(?:open\.)?spotify(?:\.com)?$/i.test(info.music_service ?? "")) return null;
  const songUrl =
    "https://open.spotify.com/" +
    (id ? "track/" + id : "search/" + encodeURIComponent(title + " " + artist));
  return {
    title,
    artist,
    album: meta?.release_name ?? "",
    songUrl,
    listenedAt: listen.listened_at ?? null,
  };
}

async function artwork(songUrl: string) {
  if (!songUrl.startsWith("https://open.spotify.com/track/")) return "";
  const response = await fetch(
    "https://open.spotify.com/oembed?url=" + encodeURIComponent(songUrl),
    {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(2000),
    },
  );
  if (!response.ok) return "";
  const { thumbnail_url } = await response.json();
  if (!thumbnail_url) return "";
  const url = new URL(thumbnail_url);
  return url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    ["i.scdn.co", "image-cdn-ak.spotifycdn.com", "image-cdn-fa.spotifycdn.com"].includes(url.host)
    ? url.href
    : "";
}

export async function getListenBrainzTrack(username: string) {
  const [now, history] = await Promise.all([
    listens(username, true).catch(() => []),
    listens(username, false).catch(() => []),
  ]);
  const live = now.map(spotifySong).find(Boolean);
  const recent = history.map(spotifySong);
  const main = live ?? recent.find(Boolean);
  if (!main) return null;
  const previous = recent.find(
    (track) =>
      track &&
      track.songUrl !== main.songUrl &&
      (track.title !== main.title || track.artist !== main.artist),
  );
  return {
    ...main,
    hasTrack: true,
    source: "listenbrainz",
    service: "spotify",
    isPlaying: !!live,
    previous: previous ?? null,
    albumImageUrl: await artwork(main.songUrl).catch(() => ""),
  };
}
