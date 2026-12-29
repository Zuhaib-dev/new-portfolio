import { getListenBrainzTrack } from "@/lib/listenbrainz";
import { getSpotifyTrack } from "@/lib/spotify";
import { getNowPlaying } from "@/lib/lastfm";
import { NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const { limited, retryAfterMs } = rateLimit(ip, "spotify", 30, 60_000);

  if (limited) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) },
      },
    );
  }
  try {
    const username = process.env.LISTENBRAINZ_USERNAME?.trim();
    if (username) {
      const track = await getListenBrainzTrack(username);
      return NextResponse.json(track ?? { hasTrack: false });
    }
    const spotify = await getSpotifyTrack().catch(() => null);
    if (spotify) return NextResponse.json(spotify);
    const response = await getNowPlaying();

    if (!response || response.status === 204 || !response.ok) {
      return NextResponse.json({ hasTrack: false });
    }

    const data = await response.json();
    const tracks = data?.recenttracks?.track;

    if (!tracks || tracks.length === 0) {
      return NextResponse.json({ hasTrack: false });
    }

    const track = tracks[0];

    // Check if the track is currently playing ("@attr" property with "nowplaying": "true")
    const isPlaying = track["@attr"]?.nowplaying === "true";

    const songUrl = track.url;
    const title = track.name;
    const artist = track.artist["#text"];
    const album = track.album?.["#text"];
    const images: { size: string; "#text": string }[] = track.image ?? [];
    const albumImageUrl =
      images.find((img) => img.size === "extralarge")?.["#text"] ||
      images.find((img) => img.size === "large")?.["#text"] ||
      "";

    return NextResponse.json({
      source: "lastfm",
      album,
      albumImageUrl,
      artist,
      isPlaying,
      hasTrack: true,
      songUrl,
      title,
    });
  } catch {
    return NextResponse.json({ hasTrack: false });
  }
}
