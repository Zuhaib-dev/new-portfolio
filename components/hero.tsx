"use client";
import { feedback } from "./sound-provider";

import Link from "next/link";
import LakeCover from "./lake-cover";
import { ProfileActions } from "./header";
import { Copy, Mail, Terminal, Check, ArrowUpRight, MapPin } from "lucide-react";
import { FaSpotify, FaYoutube } from "react-icons/fa6";
import { socialLinks, email } from "@/lib/social-links";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";

const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = setInterval(update, 10000);
    return () => clearInterval(timer);
  }, []);
  return time ? <span>· &nbsp;{time}</span> : null;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      feedback("copied");
      setStatus("Copied");
    } catch {
      feedback("error");
      setStatus(value);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2400);
  }

  return (
    <button onClick={copy} aria-label={label} title={label} className="copy-action">
      {status === "Copied" ? <Check size={14} /> : <Copy size={14} />}
      <span role="status">{status}</span>
    </button>
  );
}

type Track = {
  isPlaying: boolean;
  source: "spotify" | "lastfm" | "listenbrainz";
  service?: "youtube" | "spotify";
  songUrl: string;
  title: string;
  artist: string;
  albumImageUrl: string;
  album: string;
};

function Listening() {
  const [track, setTrack] = useState<Track | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      if (!navigator.onLine) {
        setTrack(null);
        return;
      }
      try {
        const res = await fetch("/api/spotify", { signal: controller.signal });
        if (!res.ok) {
          setTrack(null);
          return;
        }
        const data = await res.json();
        setTrack(data.hasTrack ? data : null);
      } catch {
        if (!controller.signal.aborted) setTrack(null);
      }
    }
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      document.removeEventListener("visibilitychange", refresh);
      controller.abort();
      clearInterval(timer);
    };
  }, []);
  const playing = !!track?.isPlaying;
  const youtube = track?.service === "youtube";
  const service = youtube ? "YouTube Music" : "Spotify";
  const listenUrl =
    track && track.source !== "lastfm"
      ? track.songUrl
      : track
        ? "https://open.spotify.com/search/" + encodeURIComponent(track.title + " " + track.artist)
        : "https://open.spotify.com/";
  return (
    <div className="listening" data-playing={playing} data-service={track?.service}>
      <span className="turntable" aria-hidden="true">
        <span className="vinyl" />
        {track?.albumImageUrl ? (
          <Image unoptimized src={track.albumImageUrl} width={60} height={60} alt="" />
        ) : (
          <span className="sleeve" />
        )}
      </span>
      <div className="min-w-0">
        <span className="player-status">
          {youtube ? <FaYoutube size={16} /> : <FaSpotify size={15} />} {service}
          {playing && <span className="sr-only"> · Now playing</span>}
          {playing && (
            <span className="equalizer" aria-hidden="true">
              {[8, 13, 6, 10].map((height, i) => (
                <i key={i} style={{ height, animationDelay: -i * 0.16 + "s" }} />
              ))}
            </span>
          )}
        </span>
        <strong className="block truncate">{track?.title || "Nothing playing"}</strong>
        {track ? (
          <a
            className="block truncate text-xs"
            href={track.songUrl}
            target="_blank"
            rel="noreferrer"
          >
            {playing ? "" : "Last played · "}
            {track.artist}
            {track.album ? " · " + track.album : ""}
          </a>
        ) : (
          <span className="block text-xs">Record player idle</span>
        )}
      </div>
      <a
        className="spotify-action"
        href={listenUrl}
        aria-label={track ? "Find " + track.title + " on " + service : "Open Spotify"}
        target="_blank"
        rel="noreferrer"
      >
        <span>{track ? "Listen" : "Open Spotify"}</span>
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

export default function Hero() {
  const [wish, setWish] = useState(0);
  return (
    <section id="about">
      <LakeCover wish={wish} />

      <div className="profile">
        <Link href="/about" className="portrait" aria-label="About Zuhaib Rashid">
          <Image src="/profilePic.webp" alt="" width={96} height={96} priority />
        </Link>
        <div className="identity">
          <h1>Zuhaib Rashid</h1>
          <button
            className="bloom"
            title="Make a wish"
            aria-label="Send a shooting star over Dal Lake"
            onClick={() => setWish(wish + 1)}
          >
            <svg viewBox="0 0 24 24" key={wish} fill="currentColor" aria-hidden>
              {[0, 45, 90, 135].map((angle) => (
                <rect
                  key={angle}
                  x="10"
                  y="1"
                  width="4"
                  height="22"
                  rx="1"
                  transform={"rotate(" + angle + " 12 12)"}
                />
              ))}
              <circle cx="12" cy="12" r="3" fill="hsl(var(--background))" />
            </svg>
          </button>
          <p>Full Stack Engineer</p>
          <div className="location">
            <MapPin size={13} /> Srinagar, India <LocalTime />
          </div>
        </div>
        <ProfileActions />
      </div>

      <div className="intro">
        <p>
          <strong>Hey, I’m Zuhaib.</strong> I build web apps and open-source tools with{" "}
          <strong>React</strong>, <strong>Next.js</strong> and <strong>TypeScript</strong>.
        </p>
        <p>
          I like working on both sides of a click. In{" "}
          <Link href="/projects/flourish-ui">Flourish UI</Link>, I’m figuring out how a button
          should feel. In <Link href="/projects/traceora">Traceora</Link>, I’m following the request
          it sends all the way to the database.
        </p>
        <div className="intro-actions">
          <div className="email-action">
            <a href={"mailto:" + email}>
              <Mail size={15} /> Email me
            </a>
            <CopyButton value={email} label="Copy email address" />
          </div>
          <Link href="/projects" className="work-action">
            View work <ArrowUpRight size={16} />
          </Link>
        </div>
        <Listening />
        <div className="connections">
          <nav aria-label="Social profiles">
            {socialLinks.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                title={label}
                aria-label={label}
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                <Icon />
              </a>
            ))}
          </nav>
          <div className="cli">
            <a href="https://www.npmjs.com/package/zuhaibrashid" target="_blank" rel="noreferrer">
              <Terminal size={14} />
              npx zuhaibrashid
            </a>
            <CopyButton value="npx zuhaibrashid" label="Copy CLI command" />
          </div>
        </div>
      </div>
    </section>
  );
}
