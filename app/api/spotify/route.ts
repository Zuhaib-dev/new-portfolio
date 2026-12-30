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
  const username = process.env.LISTENBRAINZ_USERNAME?.trim() || "Zuhaib Rashid";
  const track = await getListenBrainzTrack(username).catch(() => null);
  return NextResponse.json(track ?? { hasTrack: false }, {
    headers: { "Cache-Control": "no-store" },
  });
}
