import { getSpotifyTrack } from "@/lib/spotify";
import { getListenBrainzTrack } from "@/lib/listenbrainz";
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
  const direct = await getSpotifyTrack?.().catch(() => undefined);
  // A successful empty Spotify response must never resurrect an old live track.
  const username = process.env.LISTENBRAINZ_USERNAME?.trim() || "Zuhaib Rashid";
  const track =
    direct === undefined ? await getListenBrainzTrack(username).catch(() => null) : direct;
  return NextResponse.json(track ?? { hasTrack: false }, {
    headers: { "Cache-Control": "no-store" },
  });
}
