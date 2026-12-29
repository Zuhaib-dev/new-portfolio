// Only public metadata is needed. The user's scrobbling token stays in their player.
type Listen = {
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    release_name?: string;
    additional_info?: { origin_url?: string; music_service?: string; spotify_id?: string };
  };
};

async function latest(username: string, playing: boolean): Promise<Listen | undefined> {
  const endpoint = playing ? "playing-now" : "listens?count=1";
  const result = await fetch(
    "https://api.listenbrainz.org/1/user/" + encodeURIComponent(username) + "/" + endpoint,
    {
      headers: {
        "User-Agent": "ZuhaibRashidPortfolio/1.0 (https://www.zuhaibrashid.com)",
        Accept: "application/json",
      },
      next: { revalidate: playing ? 20 : 60 },
      signal: AbortSignal.timeout(3500),
    },
  );
  if (!result.ok) return;
  return (await result.json()).payload?.listens?.[0];
}

export async function getListenBrainzTrack(username: string) {
  const playing = await latest(username, true).catch(() => undefined);
  const listen = playing ?? (await latest(username, false));
  const metadata = listen?.track_metadata;
  const title = metadata?.track_name;
  const artist = metadata?.artist_name;
  if (typeof title !== "string" || typeof artist !== "string" || !title || !artist) return null;

  const info = metadata?.additional_info;
  // Rebuild links from recognized track IDs. Never render an arbitrary submitted URL.
  const url = info?.origin_url && URL.canParse(info.origin_url) ? new URL(info.origin_url) : null;
  const host = url?.hostname ?? "";
  const youtube =
    ["music.youtube.com", "www.youtube.com", "youtube.com", "youtu.be"].includes(host) ||
    /^(music\.)?youtube(\.com)?$/i.test(info?.music_service ?? "");
  const video = host === "youtu.be" ? url?.pathname.slice(1) : url?.searchParams.get("v");
  const id =
    (host === "open.spotify.com"
      ? url?.pathname.match(/^\/(?:intl-[a-z]+\/)?track\/([a-zA-Z0-9]{22})$/)?.[1]
      : null) ??
    info?.spotify_id?.match(
      /^(?:spotify:track:|https:\/\/open\.spotify\.com\/track\/)?([a-zA-Z0-9]{22})$/,
    )?.[1];
  const query = encodeURIComponent(title + " " + artist);
  const songUrl = youtube
    ? "https://music.youtube.com/" +
      (video && /^[\w-]{11}$/.test(video) ? "watch?v=" + video : "search?q=" + query)
    : "https://open.spotify.com/" + (id ? "track/" + id : "search/" + query);
  return {
    hasTrack: true,
    isPlaying: !!playing,
    title,
    artist,
    album: typeof metadata.release_name === "string" ? metadata.release_name : "",
    source: "listenbrainz",
    service: youtube ? "youtube" : "spotify",
    songUrl,
    albumImageUrl: "",
  };
}
