// Server-side only. Request read-only playback metadata using the owner's PKCE grant.
type SpotifyItem = {
  id?: string;
  type?: string;
  is_local?: boolean;
  name?: string;
  artists?: Array<{ name?: string }>;
  album?: { name?: string; images?: Array<{ url: string; width?: number }> };
};

type Current = { is_playing: boolean; item?: SpotifyItem | null };
type Recent = { items?: Array<{ track?: SpotifyItem; played_at: string }> };

function song(item?: SpotifyItem | null, playedAt?: string) {
  if (
    !item ||
    item.type !== "track" ||
    item.is_local ||
    !item.id ||
    !/^[a-zA-Z0-9]{22}$/.test(item.id)
  )
    return null;
  const artist = item.artists
    ?.map((a) => a.name)
    .filter(Boolean)
    .join(", ");
  if (!artist || !item.name) return null;
  const images =
    item.album?.images?.filter((image) =>
      /^https:\/\/(?:i\.scdn\.co|image-cdn-(?:ak|fa)\.spotifycdn\.com)\//.test(image.url),
    ) ?? [];
  const cover = images.find((image) => image.width === 300) ?? images[0];
  const date = playedAt ? Date.parse(playedAt) : NaN;
  return {
    title: item.name,
    artist,
    album: item.album?.name ?? "",
    listenedAt: Number.isFinite(date) ? Math.floor(date / 1000) : null,
    songUrl: "https://open.spotify.com/track/" + item.id,
    albumImageUrl: cover?.url ?? "",
  };
}

function activity(current: Current | null, history: Recent | null) {
  const live = current?.is_playing ? song(current.item) : null;
  const recent = (history?.items ?? []).map((entry) => song(entry.track, entry.played_at));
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
    source: "spotify" as const,
    service: "spotify" as const,
    isPlaying: !!live,
    previous: previous ?? null,
  };
}

export type SpotifyActivity = ReturnType<typeof activity>;

// Share simultaneous requests across visitors to this server instance.
export function createSpotifyReader(clientId: string, initialToken: string) {
  let refreshToken = initialToken;
  let accessToken = "";
  let expires = 0;
  // Spotify applies separate quotas. History may be blocked for hours while
  // the live player is still available.
  const retryAt = { auth: 0, current: 0, recent: 0 };
  let history: Recent | null | undefined;
  let historyUntil = 0;
  let observed: SpotifyActivity = null;
  // null is a confirmed idle player. undefined means the API is unavailable.
  type Result = ReturnType<typeof activity> | undefined;
  let inFlight: Promise<Result> | undefined;
  let snapshot: Result;
  let validUntil = 0;

  function backoff(endpoint: keyof typeof retryAt, response: Response) {
    const wait = Number(response.headers.get("retry-after"));
    retryAt[endpoint] = Math.max(
      retryAt[endpoint],
      Date.now() + (wait > 0 ? wait : response.status === 403 ? 60 : 30) * 1000,
    );
  }

  async function authorize() {
    if (accessToken && expires > Date.now()) return true;
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });
    if (!response.ok) {
      backoff("auth", response);
      console.warn("Spotify authorization failed", response.status);
      return false;
    }
    const data = await response.json();
    if (!data.access_token) return false;
    if (data.refresh_token && data.refresh_token !== refreshToken) {
      refreshToken = data.refresh_token;
      console.warn(
        "Spotify rotated its refresh token. Reconnect and update the deployment secret.",
      );
    }
    accessToken = data.access_token;
    expires = Date.now() + Math.max(0, data.expires_in - 60) * 1000;
    return true;
  }

  async function read<T>(
    endpoint: "current" | "recent",
    path: string,
  ): Promise<T | null | undefined> {
    if (Date.now() < retryAt[endpoint]) return undefined;
    const response = await fetch("https://api.spotify.com/v1/me/player/" + path, {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(endpoint === "current" ? 8000 : 2500),
    });
    if (response.status === 204) return null;
    if (!response.ok) {
      if (response.status === 401) accessToken = "";
      if (response.status === 429 || response.status === 403) backoff(endpoint, response);
      console.warn("Spotify playback request failed", path, response.status);
      return undefined;
    }
    return response.json();
  }

  async function recentPlays() {
    if (Date.now() < historyUntil) return history;
    const result = await read<Recent>("recent", "recently-played?limit=8").catch(() => {
      retryAt.recent = Date.now() + 30_000;
      return undefined;
    });
    if (result !== undefined) {
      history = result;
      // Skips are tracked by the playback history reconciler between polls.
      historyUntil = Date.now() + 120_000;
    }
    return result;
  }

  async function update() {
    if (!(await authorize())) return undefined;
    const [current, recent] = await Promise.all([
      read<Current>("current", "currently-playing").catch((error) => {
        console.warn("Spotify live request unavailable", error?.name);
        return undefined;
      }),
      recentPlays(),
    ]);
    // An unavailable live endpoint is different from confirmed idle playback.
    if (current === undefined) return undefined;
    const track = activity(current, recent ?? null);
    if (track?.isPlaying) {
      observed = { ...track, isPlaying: false, listenedAt: Math.floor(Date.now() / 1000) };
      return track;
    }
    // A pause shouldn't switch to an older cached song during a history outage.
    if (
      observed &&
      (recent === undefined || (track && (track.listenedAt ?? 0) < (observed.listenedAt ?? 0)))
    ) {
      return observed;
    }
    if (recent === undefined) return undefined;
    observed = null;
    return track;
  }

  return async function getTrack() {
    if (Date.now() < validUntil) return snapshot;
    if (Date.now() < retryAt.auth) return undefined;
    inFlight ??= update()
      .then((result) => {
        snapshot = result;
        validUntil = Date.now() + 3000;
        return result;
      })
      .finally(() => {
        inFlight = undefined;
      });
    return inFlight;
  };
}

const { SPOTIFY_CLIENT_ID, SPOTIFY_REFRESH_TOKEN } = process.env;
export const getSpotifyTrack =
  SPOTIFY_CLIENT_ID && SPOTIFY_REFRESH_TOKEN
    ? createSpotifyReader(SPOTIFY_CLIENT_ID, SPOTIFY_REFRESH_TOKEN)
    : undefined;
