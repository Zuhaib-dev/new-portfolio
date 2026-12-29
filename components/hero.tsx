"use client";

import Link from "next/link";
import LakeCover from "./lake-cover";
import { ProfileActions } from "./header";
import { Copy, Mail, Terminal, Check, ArrowUpRight, MapPin, Music2 } from "lucide-react";
import { FaXTwitter, FaLinkedinIn, FaGithub, FaInstagram, FaPinterest } from "react-icons/fa6";
import { SiLeetcode } from "react-icons/si";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";

const socialLinks = [
  { icon: FaXTwitter, href: "https://x.com/xuhaib_x9", label: "X / Twitter" },
  {
    icon: FaLinkedinIn,
    href: "https://www.linkedin.com/in/zuhaib-rashid-661345318/",
    label: "LinkedIn",
  },
  { icon: FaGithub, href: "https://github.com/zuhaib-dev", label: "GitHub" },
  {
    icon: FaInstagram,
    href: "https://www.instagram.com/zoh.aib__/",
    label: "Instagram",
  },
  {
    icon: FaPinterest,
    href: "https://in.pinterest.com/xuhaibx9/",
    label: "Pinterest",
  },
  {
    icon: SiLeetcode,
    href: "https://leetcode.com/u/yN1fTR7Ffv/",
    label: "LeetCode",
  },
];

const email = "zuhaibrashid01@gmail.com";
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
      setStatus("Copied");
    } catch {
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
  songUrl: string;
  title: string;
  artist: string;
  albumImageUrl: string;
};

function Listening() {
  const [track, setTrack] = useState<Track | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/spotify", { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        setTrack(data.hasTrack ? data : null);
      } catch {
        // A missing listening history shouldn't block the profile.
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);
  if (!track) return null;
  return (
    <a className="listening" href={track.songUrl} target="_blank" rel="noreferrer">
      {track.albumImageUrl ? (
        <Image unoptimized src={track.albumImageUrl} width={46} height={46} alt="" />
      ) : (
        <Music2 size={24} />
      )}
      <span className="min-w-0">
        <span className="block text-xs">{track.isPlaying ? "Listening now" : "Last played"}</span>
        <span className="block truncate">
          <strong>{track.title}</strong> · {track.artist}
        </span>
      </span>
      <ArrowUpRight className="ml-auto shrink-0" size={16} />
    </a>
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
