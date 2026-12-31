"use client";

import Image from "next/image";
import { ArrowUpRight, History } from "lucide-react";
import { FaSpotify } from "react-icons/fa6";
import { useEffect, useRef, useState } from "react";
import { createPlaybackHistory, type Playback } from "@/lib/playback-history";

function since(timestamp: number) {
  const mins = Math.floor((Date.now() / 1000 - timestamp) / 60);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + "m ago";
  if (mins < 1440) return Math.floor(mins / 60) + "h ago";
  return Math.floor(mins / 1440) + "d ago";
}

function Cover({ track }: { track: Playback | null }) {
  return track?.albumImageUrl ? (
    <Image
      key={track.albumImageUrl}
      loading="eager"
      unoptimized
      src={track.albumImageUrl}
      width={60}
      height={60}
      alt=""
      onError={(event) => {
        if (event.currentTarget.getAttribute("src") !== "/dal-lake-sleeve.webp") {
          event.currentTarget.src = "/dal-lake-sleeve.webp";
        }
      }}
    />
  ) : (
    <span className="sleeve" />
  );
}

type Player = { track: Playback | null; outgoing?: Playback };

export default function Listening() {
  const card = useRef<HTMLElement>(null);
  const [{ track, outgoing }, setPlayer] = useState<Player>({ track: null });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const reconcile = createPlaybackHistory(() => window.sessionStorage);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function display(next: Playback | null) {
      const box = card.current?.getBoundingClientRect();
      const visible = box && box.top < window.innerHeight && box.bottom > 0 && !document.hidden;
      setPlayer(({ track }) => ({
        track: next,
        outgoing:
          visible &&
          !reduced.matches &&
          next?.isPlaying &&
          track &&
          track.songUrl !== next.songUrl &&
          (track.title !== next.title || track.artist !== next.artist)
            ? track
            : undefined,
      }));
    }
    // A single delayed response shouldn't flash an older scrobble or empty the card.
    let lastLive = 0;
    let active: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      clearTimeout(timer);
      active?.abort();
      active = undefined;
      if (document.hidden) return;
      if (!navigator.onLine) {
        display(null);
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
        if (data?.source === "spotify" || Date.now() - lastLive < 15_000) interval = 5000;
        if (response.status === 429)
          interval = Math.max(interval, Number(response.headers.get("Retry-After") || 30) * 1000);
        if (active === controller) {
          const next = data?.hasTrack ? data : null;
          if (next?.source === "spotify" && next.isPlaying) lastLive = Date.now();
          else if (next?.source === "spotify" || data?.hasTrack === false) lastLive = 0;
          else if (Date.now() - lastLive < 15_000) return;
          display(next ? reconcile(next) : null);
        }
      } catch {
        if (active === controller && Date.now() - lastLive >= 15_000) display(null);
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
  useEffect(() => {
    if (!outgoing) return;
    const timer = window.setTimeout(
      () => setPlayer((state) => (state.outgoing === outgoing ? { track: state.track } : state)),
      400,
    );
    return () => clearTimeout(timer);
  }, [outgoing]);
  const playing = !!track?.isPlaying;
  const previous = track?.previous;
  return (
    <aside
      ref={card}
      className="listening"
      data-changing={outgoing ? "true" : undefined}
      data-playing={playing}
      aria-label="Spotify listening activity"
      aria-busy={!loaded}
    >
      <div className="player-main">
        <span className="turntable" aria-hidden>
          <span className="vinyl" />
          <span className="record-cover">
            <Cover track={track} />
          </span>
          {outgoing && (
            <span className="departing-cover">
              <Cover track={outgoing} />
            </span>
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
          <div className="song-window">
            {outgoing && (
              <div className="departing-song" aria-hidden>
                <strong className="block truncate">{outgoing.title}</strong>
                <span className="block truncate text-xs">{outgoing.artist}</span>
              </div>
            )}
            <div key={track?.songUrl} className="song-info" aria-live="polite" aria-atomic="true">
              <strong className="block truncate" title={track?.title}>
                {track?.title || (loaded ? "Nothing playing" : "Checking Spotify…")}
              </strong>
              <span className="block truncate text-xs">
                {track?.artist || (loaded ? "Record player idle" : "Fetching recent listens")}
              </span>
            </div>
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
