"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileText, List, Menu, Moon, Search, Sun } from "lucide-react";
import { FeedbackToggle, feedback } from "@/components/sound-provider";
import { openSearch, SearchShortcut } from "@/components/command-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const sections = [
  ["about", "Overview"],
  ["github-stats", "Contributions"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["blogs", "Blog"],
  ["education", "Education"],
  ["contact", "Contact"],
];

export function SectionIndex() {
  const [current, setCurrent] = useState(0);
  const needle = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const nodes = sections.map(([id]) => document.getElementById(id));
    const marker = needle.current;
    if (!marker) return;
    let frame = 0;
    let previous = window.scrollY;
    let stops: number[] = [];
    let lastSection = -1;

    const update = () => {
      frame = 0;
      if (!stops.length) return;
      const y = Math.max(0, Math.min(window.scrollY, stops[stops.length - 1]));
      if (Math.abs(y - previous) >= 1) {
        marker.dataset.direction = y < previous ? "up" : "down";
        previous = y;
      }

      let index = 0;
      while (index + 1 < stops.length && stops[index + 1] <= y) index++;
      const distance = stops[index + 1] - stops[index];
      const progress = distance > 0 ? (y - stops[index]) / distance : 0;
      marker.style.transform = "translate3d(0," + (index + progress) * 100 + "%,0)";

      // Match short sections and the last reachable anchor at the bottom of the page.
      const active = progress > 0.85 ? index + 1 : index;
      if (active !== lastSection) {
        lastSection = active;
        setCurrent(active);
      }
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    const measure = () => {
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      stops = nodes.map((node) => {
        if (!node) return 0;
        const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
        return Math.max(
          0,
          Math.min(maxY, Math.round(window.scrollY + node.getBoundingClientRect().top - margin)),
        );
      });
      // Keep the last headings distinct when the viewport is taller than the form.
      for (let i = stops.length - 2; i > 0; i--) {
        stops[i] = Math.min(stops[i], Math.max(0, stops[i + 1] - 100));
      }
      queue();
    };
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          if (entry.boundingClientRect.top > 0) entry.target.setAttribute("data-entered", "");
        }
      },
      { rootMargin: "0px 0px 12px" },
    );
    const observer = new ResizeObserver(measure);
    nodes.forEach((node) => node && observer.observe(node));
    observer.observe(document.body);
    nodes.forEach((node) => {
      if (node && node.getBoundingClientRect().top > window.innerHeight) reveal.observe(node);
    });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      reveal.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <nav className="section-index" aria-label="Page index">
      <div>
        <List size={15} /> Index
      </div>
      <ol>
        {sections.map(([id, label], i) => (
          <li key={id} data-visited={current > i || undefined}>
            <a href={"#" + id} aria-current={current === i ? "location" : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ol>
      <span ref={needle} className="needle" aria-hidden>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
          <path d="M1.4 1.2 8 4.2l6.6-3L8 15.5z" />
        </svg>
      </span>
      <button onClick={openSearch} aria-haspopup="dialog">
        <Search size={13} /> Search <SearchShortcut />
      </button>
    </nav>
  );
}

export function ProfileActions() {
  const { resolvedTheme, setTheme } = useTheme();
  const ownCue = useRef(false);
  return (
    <div className="profile-actions">
      <Link href="/resume" aria-label="Resume" title="Resume">
        <FileText />
      </Link>
      <button
        onClick={() => {
          const theme = resolvedTheme === "dark" ? "light" : "dark";
          feedback("toggle");
          setTheme(theme);
        }}
        aria-label="Toggle theme"
        title="Toggle theme"
      >
        <Sun className="hidden dark:block" />
        <Moon className="dark:hidden" />
      </button>
      <DropdownMenu
        modal={false}
        onOpenChange={(open) => {
          if (open || !ownCue.current) feedback(open ? "expand" : "collapse");
          ownCue.current = false;
        }}
      >
        <DropdownMenuTrigger aria-label="Navigation" title="Navigation">
          <Menu />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onClickCapture={(event) => {
            ownCue.current =
              event.target instanceof Element &&
              !!event.target.closest("[data-feedback-toggle],[data-open-search]");
          }}
          className="site-menu w-56 p-1.5 max-h-[75dvh] overflow-y-auto"
          sideOffset={6}
        >
          <DropdownMenuItem data-open-search onSelect={() => requestAnimationFrame(openSearch)}>
            <Search size={14} className="mr-2" /> Search <SearchShortcut />
          </DropdownMenuItem>
          <FeedbackToggle />
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/hire">Hire me</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/lab">Both sides of a click</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/playground">Design playground</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {sections.map(([id, label]) => (
            <DropdownMenuItem asChild key={id}>
              <Link href={"/#" + id}>{label}</Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/about">About me</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/developers">Developers</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <header className="inner-nav">
      <nav aria-label="Main">
        <Link href="/" aria-label="Home">
          <ArrowLeft size={15} />
          <span>Home</span>
        </Link>
        <Link href="/projects" aria-current={pathname.startsWith("/projects") ? "page" : undefined}>
          Projects
        </Link>
        <Link href="/blogs" aria-current={pathname.startsWith("/blogs") ? "page" : undefined}>
          Blog
        </Link>
      </nav>
      <button
        className="open-search"
        onClick={openSearch}
        aria-label="Search portfolio"
        aria-haspopup="dialog"
      >
        <Search size={16} />
        <SearchShortcut />
      </button>
      <ProfileActions />
    </header>
  );
}
