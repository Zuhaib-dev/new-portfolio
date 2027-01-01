"use client";
import { track } from "@/lib/analytics";
import { feedback } from "./sound-provider";

import Link from "next/link";
import LakeCover from "./lake-cover";
import NamePronunciation from "./name-pronunciation";
import { ProfileActions } from "./header";
import { Copy, Mail, Terminal, Check, ArrowUpRight, MapPin } from "lucide-react";
import VisitorCounter from "./visitor-counter";
import Listening from "./listening";
import { socialLinks, email } from "@/lib/social-links";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { LocalTime } from "./local-time";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      track(value === email ? "email_copied" : "cli_copied");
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
  return (
    <section id="about">
      <LakeCover />

      <div className="profile">
        <Link href="/about" className="portrait" aria-label="About Zuhaib Rashid">
          <Image src="/profilePic.webp" alt="" width={96} height={96} priority />
        </Link>
        <div className="identity">
          <div className="profile-name">
            <h1>Zuhaib Rashid</h1>
            <NamePronunciation />
          </div>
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
          I like working on <Link href="/lab">both sides of a click</Link>. In{" "}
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
          <Link href="/hire" className="work-action">
            Hire me <ArrowUpRight size={16} />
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
                <Icon aria-hidden />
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
