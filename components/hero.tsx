"use client";
import { feedback } from "./sound-provider";

import Link from "next/link";
import LakeCover from "./lake-cover";
import { ProfileActions } from "./header";
import { Copy, Mail, Terminal, Check, ArrowUpRight, MapPin } from "lucide-react";
import VisitorCounter from "./visitor-counter";
import Listening from "./listening";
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
        <VisitorCounter />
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
