"use client";
import { track } from "@/lib/analytics";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, FileText, Moon, Sun, Plane } from "lucide-react";
import Contact from "../contact";
import { LocalTime } from "../local-time";
import { feedback } from "../sound-provider";

const briefs = [
  {
    label: "Web app",
    subject: "Full-stack web app",
    title: "HealOS",
    text: "I’m building a hospital dashboard that connects appointments, staff schedules and billing in one place.",
    link: "View case study",
    href: "/projects/healos",
    image: "/projects/healos.webp",
    prompt: "Who will use your app, and what should they be able to do first?",
  },
  {
    label: "UI & motion",
    subject: "Interface design and motion",
    title: "Flourish UI",
    text: "I made 65 editable React components. Try tuning a ticket’s tilt or scattering a flower into pixels.",
    link: "Try the playground",
    href: "/playground",
    image: "/projects/flourish-ui.webp",
    prompt: "Which screen or interaction would you like to improve? A design link helps.",
  },
  {
    label: "Dev tools",
    subject: "Developer tools and integrations",
    title: "Traceora",
    text: "I built a timeline that follows a click into the database. Try a failed checkout and see where it stops.",
    link: "Trace a checkout",
    href: "/lab",
    image: "/projects/traceora.webp",
    prompt: "What slows your team down? Tell me about your stack and workflow.",
  },
  {
    label: "Full-time",
    subject: "Full-time engineering role",
    title: "Internpe",
    text: "I helped improve page speed by optimizing images and loading code only on the routes that needed it.",
    link: "See my experience",
    href: "/#experience",
    image: null,
    prompt: "Tell me about the team, the role, and where you work.",
  },
];

function Postcard() {
  const [day, setDay] = useState(false);
  return (
    <button
      className="postcard"
      type="button"
      title={day ? "Show Dal Lake at night" : "Show Dal Lake at sunrise"}
      onClick={() => {
        setDay(!day);
        feedback("toggle");
      }}
      data-day={day}
    >
      <span className="lake-print">
        <Image priority src="/dal-lake.webp" alt="" width={660} height={220} sizes="310px" />
        <Image src="/dal-lake-morning.webp" alt="" width={660} height={220} sizes="310px" />
        <svg className="stamp-stars" aria-hidden viewBox="0 0 300 120">
          {[
            [60, 19],
            [128, 12],
            [172, 27],
            [193, 8],
            [237, 21],
            [99, 30],
          ].map(([x, y], index) => (
            <path
              key={x}
              d="M0 -3 0.7 -0.7 3 0 0.7 0.7 0 3 -0.7 0.7 -3 0 -0.7 -0.7Z"
              transform={`translate(${x} ${y})`}
              style={{ animationDelay: index * 0.18 + "s" }}
            />
          ))}
        </svg>
      </span>
      <span className="post-caption">
        Dal Lake, Kashmir{" "}
        <span key={String(day)}>
          {day ? <Moon /> : <Sun />}
          {day ? "Night" : "Sunrise"}
        </span>
      </span>
      <svg aria-hidden viewBox="0 0 118 84" className="postmark" fill="none" stroke="currentColor">
        <path id="stamp-ring" d="M60 40a20 20 0 1 1 40 0a20 20 0 1 1 -40 0" stroke="none" />
        <circle cx="80" cy="40" r="33" strokeWidth="1.6" />
        <circle cx="80" cy="40" r="29" />
        <g fill="currentColor" stroke="none" fontWeight="700" fontSize="8.4" letterSpacing="1.6">
          <text>
            <textPath href="#stamp-ring" startOffset="25%" textAnchor="middle">
              SRINAGAR
            </textPath>
          </text>
          <text x="80" y="61" textAnchor="middle">
            INDIA
          </text>
        </g>
        {[0, 5, 10, 15].map((y) => (
          <path key={y} transform={"translate(0 " + y + ")"} d="M3 34Q11 28 22 33T40 33T60 33" />
        ))}
        <Plane x="69" y="27" width="23" height="23" strokeWidth={1.5} />
      </svg>
    </button>
  );
}

export function Hire() {
  const [active, select] = useState(0);
  const brief = briefs[active];
  return (
    <article className="hire">
      <header>
        <svg
          className="airmail"
          viewBox="0 0 320 78"
          aria-hidden
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path
            strokeDasharray="4 5"
            d="M2 49C58 -18 133 81 155 31C169 0 117 5 126 35C135 67 219 3 274 44"
          />
          <g transform="translate(276 31) rotate(26)">
            <path
              d="M0 10L26 0L17 24L11 15L0 10Z M11 15L26 0M11 15L9 23L14 20"
              strokeLinejoin="round"
              fill="var(--panel)"
            />
          </g>
        </svg>
        <div className="hire-byline">
          <Image src="/profilePic.webp" alt="" width={40} height={40} />
          <div>
            <strong>Zuhaib Rashid</strong>
            <p>
              Srinagar, India <LocalTime />
            </p>
          </div>
        </div>
        <div className="hire-lead">
          <h1>
            Let’s work
            <br />
            together.
            <svg viewBox="0 0 258 18" className="signature" fill="none" aria-hidden>
              <path pathLength="1" d="M4 14Q93 -1 253 5Q175 5 117 13" />
            </svg>
          </h1>
          <Postcard />
        </div>
        <p className="hire-intro">
          I’m Zuhaib, a full-stack engineer in Kashmir. I can join your team or take a project from
          the first React screen to a working backend.
        </p>
        <div className="hire-links">
          <a href="#contact" onClick={() => feedback("section")}>
            Write to me <ArrowDown />
          </a>
          <Link href="/resume" target="_blank" rel="noopener">
            <FileText /> Résumé <ArrowUpRight />
          </Link>
        </div>
      </header>
      <section className="hire-choices" aria-labelledby="hire-title">
        <h2 id="hire-title">What do you have in mind?</h2>
        <div
          className="brief-switch"
          role="group"
          aria-labelledby="hire-title"
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
            const i = buttons.indexOf(event.target as HTMLButtonElement);
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? buttons.length - 1
                  : (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
            buttons[next].focus();
            buttons[next].click();
          }}
        >
          {briefs.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={active === i}
              onClick={() => {
                if (i !== active) {
                  select(i);
                  track("hire_option_selected", { option: label });
                  feedback("select");
                }
              }}
            >
              {label}
            </button>
          ))}
          <span style={{ transform: "translateX(" + active * 100 + "%)" }} />
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="brief-story" key={brief.subject}>
            <div>
              <h3>{brief.title}</h3>
              <p>{brief.text}</p>
              <Link href={brief.href}>
                {brief.link} <ArrowUpRight />
              </Link>
            </div>
            <div className="brief-art">
              {brief.image ? (
                <Image src={brief.image} alt="" fill sizes="(max-width: 570px) 90vw, 296px" />
              ) : (
                <div className="score">
                  <span>Lighthouse performance</span>
                  <strong>
                    67 <span>→</span> 92
                  </strong>
                  <div>
                    <i />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Contact brief={brief} />
    </article>
  );
}
