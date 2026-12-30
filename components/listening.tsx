"use client";

import Image from "next/image";
import { ArrowUpRight, History } from "lucide-react";
import { FaSpotify } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { createPlaybackHistory, type Playback } from "@/lib/playback-history";

function since(timestamp: number) {
  const mins = Math.floor((Date.now() / 1000 - timestamp) / 60);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + "m ago";
  if (mins < 1440) return Math.floor(mins / 60) + "h ago";
  return Math.floor(mins / 1440) + "d ago";
}

export default function Listening() {
  const [track, setTrack] = useState<Playback | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const reconcile = createPlaybackHistory(() => window.sessionStorage);
    let active: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      clearTimeout(timer);
      active?.abort();
      active = undefined;
      if (document.hidden) return;
      if (!navigator.onLine) {
        setTrack(null);
        setLoaded(true);
        return;
      }
      let interval = 15000;
      const controller = new AbortController();
      active = controller;
      const started = Date.now();
      const timeout = setTimeout(() => controller.abort(), 16500);
      try {
        const response = await fetch("/api/spotify", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = response.ok ? await response.json() : null;
        if (data?.source === "spotify") interval = 5000;
        if (response.status === 429)
          interval = Math.max(interval, Number(response.headers.get("Retry-After") || 30) * 1000);
        if (active === controller) {
          const next = data?.hasTrack ? data : null;
          setTrack(next ? reconcile(next) : null);
        }
      } catch {
        if (active === controller) setTrack(null);
      } finally {
        clearTimeout(timeout);
        if (active === controller) {
          setLoaded(true);
          timer = setTimeout(refresh, Math.max(1000, interval - (Date.now() - started)));
        }
      }
    }
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      document.removeEventListener("visibilitychange", refresh);
      clearTimeout(timer);
      active?.abort();
      active = undefined;
    };
  }, []);
  const playing = !!track?.isPlaying;
  const previous = track?.previous;
  return (
    <aside
      className="listening"
      data-playing={playing}
      aria-label="Spotify listening activity"
      aria-busy={!loaded}
    >
      <div className="player-main">
        <span className="turntable" aria-hidden>
          <span className="vinyl" />
          {track?.albumImageUrl ? (
            <Image
              key={track.albumImageUrl}
              loading="eager"
              unoptimized
              src={track.albumImageUrl}
              width={60}
              height={60}
              alt=""
              onError={(event) => {
                if (event.currentTarget.getAttribute("src") !== "/dal-lake.webp") {
                  event.currentTarget.src = "/dal-lake.webp";
                }
              }}
            />
          ) : (
            <span className="sleeve" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <span className="player-status">
            <FaSpotify size={15} aria-label="Spotify" />
            {playing ? "Now playing" : track ? "Last played" : "Spotify"}
            {playing && (
              <span className="equalizer" aria-hidden>
                {[8, 13, 6, 10].map((height, i) => (
                  <i key={i} style={{ height, animationDelay: -i * 0.16 + "s" }} />
                ))}
              </span>
            )}
            {!playing && track?.listenedAt ? (
              <time dateTime={new Date(track.listenedAt * 1000).toISOString()}>
                {" "}
                · {since(track.listenedAt)}
              </time>
            ) : null}
          </span>
          <div key={track?.songUrl} className="song-info">
            <strong className="block truncate" title={track?.title}>
              {track?.title || (loaded ? "Nothing playing" : "Checking Spotify…")}
            </strong>
            <span className="block truncate text-xs">
              {track?.artist || (loaded ? "Record player idle" : "Fetching recent listens")}
            </span>
          </div>
        </div>
        <a
          className="spotify-action"
          href={track?.songUrl ?? "https://open.spotify.com/"}
          aria-label={track ? "Listen to " + track.title + " on Spotify" : "Open Spotify"}
          target="_blank"
          rel="noreferrer"
        >
          <span>{track ? "Listen" : "Spotify"}</span>
          <ArrowUpRight size={16} />
        </a>
      </div>
      {!loaded && <div className="previous-song" aria-hidden />}
      {previous && (
        <a
          className="previous-song"
          href={previous.songUrl}
          target="_blank"
          rel="noreferrer"
          title={previous.title + " · " + previous.artist}
        >
          <History size={14} aria-hidden />
          <span>Before that</span>
          <span className="truncate">
            {previous.title} · {previous.artist}
          </span>
          <ArrowUpRight size={14} aria-hidden />
        </a>
      )}
    </aside>
  );
}
