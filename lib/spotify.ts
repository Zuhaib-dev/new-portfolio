const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = process.env;
let accessToken: { value: string; expires: number } | undefined;

async function getAccessToken() {
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) return;
  if (accessToken && accessToken.expires > Date.now()) return accessToken.value;
  const basic = Buffer.from(SPOTIFY_CLIENT_ID + ":" + SPOTIFY_CLIENT_SECRET).toString("base64");
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + basic,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: SPOTIFY_REFRESH_TOKEN,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) return;
  const data = await response.json();
  if (!data.access_token) return;
  accessToken = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  return accessToken.value;
}

// Only expose public track metadata. Playback stays in Spotify.
export async function getSpotifyTrack() {
  const token = await getAccessToken();
  if (!token) return null;
  const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: { Authorization: "Bearer " + token },
    next: { revalidate: 15 },
    signal: AbortSignal.timeout(4000),
  });
  if (response.status === 401) accessToken = undefined;
  if (response.status !== 200) return null;
  const data = await response.json();
  const track = data.item;
  if (
    !data.is_playing ||
    track?.type !== "track" ||
    track.is_local ||
    !track.external_urls?.spotify
  )
    return null;
  return {
    source: "spotify",
    hasTrack: true,
    isPlaying: true,
    songUrl: track.external_urls.spotify,
    title: track.name,
    artist: track.artists.map((artist: { name: string }) => artist.name).join(", "),
    album: track.album.name,
    albumImageUrl: track.album.images.at(-1)?.url || "",
  };
}
