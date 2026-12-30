import { getSpotifyTrack } from "@/lib/spotify";
import { createPlaybackHistory } from "@/lib/playback-history";
import { getProductionPreview } from "@/lib/spotify-preview";
import { getListenBrainzTrack } from "@/lib/listenbrainz";
import { NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
const reconcile = createPlaybackHistory();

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
  let track = await getSpotifyTrack?.().catch(() => undefined);
  let preview = false;
  if (process.env.NODE_ENV === "development" && track === undefined && getSpotifyTrack) {
    track = await getProductionPreview().catch(() => undefined);
    preview = track !== undefined;
  }
  // A successful empty Spotify response must never resurrect an old live track.
  const username = process.env.LISTENBRAINZ_USERNAME?.trim() || "Zuhaib Rashid";
  const result =
    track === undefined ? await getListenBrainzTrack(username).catch(() => null) : track;
  return NextResponse.json(result ? reconcile(result) : { hasTrack: false }, {
    headers: {
      "Cache-Control": "no-store",
      ...(preview ? { "X-Listening-Preview": "production" } : {}),
    },
  });
}
