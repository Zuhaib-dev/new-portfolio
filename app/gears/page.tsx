import Link from "next/link";
import { Laptop, Smartphone, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import DailyQuote from "@/components/daily-quote";

// Regenerate the page with a fresh quote every eight hours.
export const revalidate = 28800;

export const metadata: Metadata = {
  title: "Gears — Zuhaib Rashid",
  description: "Tools, devices, and software I use to get work done.",
};

const devices = [
  {
    name: "MacBook M3 Pro",
    icon: Laptop,
  },
  {
    name: "Redmi 13C",
    icon: Smartphone,
  },
];

const extensions = [
  { name: "Unhook" },
  { name: "uBlock Origin" },
  { name: "React Developer Tools" },
  { name: "daily.dev" },
  { name: "Grammarly" },
  { name: "Wappalyzer" },
  { name: "ColorZilla" },
];

const software = [
  { name: "Dia" },
  { name: "Notion" },
  { name: "TickTick" },
  { name: "OBS Studio" },
  { name: "VLC" },
  { name: "Ghostty" },
];

export default function GearsPage() {
  return (
    <article className="archive journal">
      <h1>Gear</h1>
      <p>The devices and apps I use for development, planning and recording.</p>
      <ul className="devices">
        {devices.map(({ name, icon: Icon }) => (
          <li key={name}>
            <Icon size={22} />
            {name}
          </li>
        ))}
      </ul>
      <h2>Software</h2>
      <ul className="tool-list">
        {software.map(({ name }) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <h2>Browser extensions</h2>
      <ul className="tool-list">
        {extensions.map(({ name }) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <Link href="/setup" className="directory-link">
        <strong>Editor setup</strong>
        <ArrowUpRight size={16} />
      </Link>
      <Link href="/terminal" className="directory-link">
        <strong>Terminal</strong>
        <ArrowUpRight size={16} />
      </Link>
      <Link href="/#development" className="directory-link">
        ← Back to the portfolio
      </Link>
      <DailyQuote />
    </article>
  );
}
