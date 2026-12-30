"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Cat,
  Check,
  CodeXml,
  CornerDownLeft,
  FileText,
  Film,
  FolderOpen,
  GraduationCap,
  House,
  Laptop,
  Mail,
  Monitor,
  Moon,
  MousePointer2,
  Newspaper,
  SearchX,
  FlaskConical,
  SlidersHorizontal,
  Shield,
  Sun,
  Terminal,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { socialLinks } from "@/lib/social-links";
import { useFollower, type FollowerType } from "@/hooks/use-follower";
import { feedback, useFeedback } from "./sound-provider";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const navigation = [
  { title: "Home", href: "/", Icon: House, key: "h" },
  { title: "Projects", href: "/projects", Icon: FolderOpen, key: "p" },
  { title: "Blog", href: "/blogs", Icon: Newspaper, key: "b" },
  { title: "Hire me", href: "/hire", Icon: BriefcaseBusiness },
  { title: "Both sides of a click", href: "/lab", Icon: FlaskConical },
  { title: "Design playground", href: "/playground", Icon: SlidersHorizontal },
  { title: "Experience", href: "/#experience", Icon: BriefcaseBusiness, key: "w" },
  { title: "Résumé", href: "/resume", Icon: FileText, key: "r" },
  { title: "Contact", href: "/#contact", Icon: Mail, key: "c" },
  { title: "About me", href: "/about", Icon: UserRound },
  { title: "Skills", href: "/#skills", Icon: CodeXml },
  { title: "Education", href: "/#education", Icon: GraduationCap },
  { title: "Gear", href: "/gears", Icon: Laptop, key: "g" },
  { title: "Editor setup", href: "/setup", Icon: Monitor },
  { title: "Terminal", href: "/terminal", Icon: Terminal },
  { title: "Books", href: "/books", Icon: BookOpen, key: "k" },
  { title: "Movies", href: "/movies", Icon: Film, key: "m" },
  { title: "Developer portal", href: "/developers", Icon: CodeXml },
  { title: "Privacy policy", href: "/privacy", Icon: Shield },
];

const followers: [FollowerType, string][] = [
  ["oneko", "Pixel cat"],
  ["oneko-white", "White pixel cat"],
  ["oneko-multiple", "Pack of cats"],
  ["custom", "Modern cat"],
  ["off", "Disable cursor follower"],
];

type SearchEntry = { slug: string; title: string; image: string; tags: string[] };
type SearchIndex = { projects: SearchEntry[]; articles: SearchEntry[] };

const searchEvent = "portfolio:search";

export function openSearch() {
  window.dispatchEvent(new Event(searchEvent));
}

export function SearchShortcut() {
  const [apple, setApple] = useState(true);
  useEffect(() => setApple(/Mac|iPad|iPhone/.test(navigator.platform)), []);
  return <kbd aria-hidden>{apple ? "⌘" : "Ctrl"} K</kbd>;
}

function PaletteResults({ projects, articles, close }: SearchIndex & { close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { followerType, setFollowerType } = useFollower();
  const { resolvedTheme, setTheme } = useTheme();
  const { enabled, toggle } = useFeedback();
  const dark = resolvedTheme === "dark";
  const go = (href: string) => {
    feedback("collapse");
    close();
    router.push(href);
  };

  return (
    <>
      <CommandInput
        placeholder="Search pages, projects, posts…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>
          <SearchX size={22} />
          <strong>No matches for “{query}”</strong>
          <span>Try a project name, a technology or a page.</span>
          <button onClick={() => setQuery("")}>Clear search</button>
        </CommandEmpty>
        <CommandGroup heading="Navigate">
          {navigation.map(({ title, href, Icon, key }) => (
            <CommandItem
              key={href}
              value={title}
              keywords={[
                href,
                ...(key === "w"
                  ? ["work"]
                  : href === "/hire"
                    ? ["freelance", "job", "hiring"]
                    : []),
              ]}
              onSelect={() => go(href)}
            >
              <Icon />
              <span>{title}</span>
              {key && <kbd>{key.toUpperCase()}</kbd>}
            </CommandItem>
          ))}
        </CommandGroup>
        {[
          { heading: "Projects", base: "/projects/", entries: projects },
          { heading: "Blog posts", base: "/blogs/", entries: articles },
        ].map(({ heading, base, entries }) => (
          <CommandGroup key={heading} heading={heading}>
            {entries.map(({ slug, title, image, tags }) => (
              <CommandItem
                key={slug}
                value={title}
                keywords={[heading, ...tags]}
                onSelect={() => go(base + slug)}
              >
                <Image width={44} height={26} src={image} alt="" />
                <span>{title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        <CommandGroup heading="Preferences">
          <CommandItem
            value={dark ? "Switch to light mode" : "Switch to dark mode"}
            keywords={["toggle theme", "appearance"]}
            onSelect={() => {
              feedback("toggle");
              setTheme(dark ? "light" : "dark");
              close();
            }}
          >
            {dark ? <Sun /> : <Moon />}
            <span>Switch to {dark ? "light" : "dark"} mode</span>
            <kbd>T</kbd>
          </CommandItem>
          <CommandItem
            value="Sound and haptics"
            data-feedback-toggle
            keywords={[
              "mute",
              "unmute",
              "volume",
              "feedback",
              "audio",
              "turn on sound",
              "turn off sound",
            ]}
            onSelect={() => {
              toggle();
              close();
            }}
          >
            {enabled ? <VolumeX /> : <Volume2 />}
            <span>Turn {enabled ? "off" : "on"} sound and haptics</span>
          </CommandItem>
          {followers.map(([value, title]) => (
            <CommandItem
              key={value}
              keywords={["cursor follower"]}
              onSelect={() => {
                feedback("select");
                setFollowerType(value);
                close();
              }}
            >
              {value === "off" ? <MousePointer2 /> : <Cat />}
              <span>{title}</span>
              {value === followerType && <Check className="ml-auto" aria-label="Active" />}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Elsewhere">
          {socialLinks.map(({ icon: Icon, href, label }) => (
            <CommandItem
              key={href}
              value={label}
              onSelect={() => {
                feedback("collapse");
                window.open(href, "_blank", "noopener,noreferrer");
                close();
              }}
            >
              <Icon />
              <span>{label}</span>
              <ArrowUpRight className="ml-auto" />
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      <div className="palette-footer" aria-hidden>
        <span>
          <kbd>
            <ArrowUp />
          </kbd>
          <kbd>
            <ArrowDown />
          </kbd>{" "}
          Navigate
        </span>
        <span>
          <kbd>
            <CornerDownLeft />
          </kbd>{" "}
          Select
        </span>
        <span>Zuhaib Rashid</span>
      </div>
    </>
  );
}

export function CommandMenu(index: SearchIndex) {
  const [open, setOpen] = useState(false);
  const changeOpen = useCallback((value: boolean) => {
    feedback(value ? "expand" : "collapse");
    setOpen(value);
  }, []);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const show = () => changeOpen(true);
    function handleKey(event: KeyboardEvent) {
      if (!event.key || event.isComposing || event.defaultPrevented || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (!event.repeat) changeOpen(!open);
        return;
      }
      if (open || event.metaKey || event.ctrlKey || event.repeat || event.shiftKey) return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest(
            'input, textarea, select, [role="menu"], [role="dialog"], [role="textbox"]',
          ))
      )
        return;
      if (key === "/") {
        event.preventDefault();
        changeOpen(true);
        return;
      }
      const page = navigation.find((item) => item.key === key);
      if (page) {
        if (page.href.includes("#")) feedback("section");
        router.push(page.href);
      }
      if (key === "t") {
        const next = resolvedTheme === "dark" ? "light" : "dark";
        feedback("toggle");
        setTheme(next);
      }
    }
    window.addEventListener(searchEvent, show);
    document.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener(searchEvent, show);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, router, resolvedTheme, setTheme, changeOpen]);

  return (
    <CommandDialog open={open} onOpenChange={changeOpen}>
      <PaletteResults {...index} close={() => setOpen(false)} />
    </CommandDialog>
  );
}
