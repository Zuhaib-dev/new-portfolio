import { z } from "zod";

const song = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  album: z.string(),
  songUrl: z.string().regex(/^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]{22}$/),
  albumImageUrl: z
    .string()
    .regex(/^(?:https:\/\/(?:i\.scdn\.co|image-cdn-(?:ak|fa)\.spotifycdn\.com)\/.+)?$/),
  listenedAt: z.number().int().nullable(),
});

const playback = song.extend({
  source: z.literal("spotify"),
  service: z.literal("spotify"),
  hasTrack: z.literal(true),
  isPlaying: z.boolean(),
  previous: song.nullable(),
});

// Read only this portfolio's public metadata. Never forward local headers or credentials.
export async function getProductionPreview() {
  if (process.env.NODE_ENV !== "development") return undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch("https://zuhaib-dev.vercel.app/api/spotify", {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(3500),
    }).catch(() => undefined);
    if (!response || response.status >= 500) continue;
    if (!response.ok) return undefined;
    const data = await response.json();
    if (data?.hasTrack === false) return null;
    const parsed = playback.safeParse(data);
    return parsed.success ? parsed.data : undefined;
  }
  return undefined;
}
