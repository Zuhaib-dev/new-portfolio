"use client";
import { track } from "@/lib/analytics";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useThemeSwitch } from "./theme-provider";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Cat,
  Check,
  CircleX,
  CodeXml,
  CornerDownLeft,
  FileText,
  Film,
  FolderOpen,
  GraduationCap,
  House,
  Keyboard,
  Laptop,
  Mail,
  Monitor,
  Moon,
  MousePointer2,
  Newspaper,
  SearchX,
  ChevronRight,
  Snowflake,
  Palette,
  FlaskConical,
  SlidersHorizontal,
  Shield,
  Sun,
  Terminal,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { scenes, useScene, useSnow, useShortcuts, type Scene } from "@/hooks/use-appearance";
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
  return <kbd>{apple ? "⌘" : "Ctrl"} K</kbd>;
}

function PaletteResults({ projects, articles, close }: SearchIndex & { close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useScene();
  const [shortcuts, setShortcuts] = useShortcuts();
  const [snow, setSnow] = useSnow();
  const { followerType, setFollowerType } = useFollower();
  const { resolvedTheme } = useTheme();
  const switchTheme = useThemeSwitch();
  const { enabled, toggle } = useFeedback();
  const dark = resolvedTheme === "dark";
  const renderPage = ({ title, href, Icon, key }: (typeof navigation)[number]) => (
    <CommandItem
      key={href}
      value={title}
      keywords={[
        href,
        ...(key === "w" ? ["work"] : href === "/hire" ? ["freelance", "job", "hiring"] : []),
      ]}
      onSelect={() => go(href)}
    >
      <Icon />
      <span>{title}</span>
      {key && shortcuts === "on" && <kbd>{key.toUpperCase()}</kbd>}
    </CommandItem>
  );
  const showAppearance = () => {
    feedback("expand");
    setQuery("Appearance");
    input.current?.focus();
    requestAnimationFrame(() => {
      input.current?.select();
      list.current?.scrollTo(0, 0);
    });
  };
  const go = (href: string) => {
    track("command_selected", { destination: href });
    feedback("collapse");
    close();
    router.push(href);
  };

  return (
    <>
      <CommandInput
        ref={input}
        placeholder="Search pages, projects, posts…"
        value={query}
        onValueChange={setQuery}
        onKeyDown={(event) => {
          if (event.key === "Backspace" && query === "Appearance") {
            event.preventDefault();
            setQuery("");
          }
        }}
      />
      {query && (
        <button
          type="button"
          className="palette-clear"
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            input.current?.focus();
          }}
        >
          <CircleX size={17} />
        </button>
      )}
      <CommandList ref={list}>
        <CommandEmpty>
          <SearchX size={22} />
          <strong>No matches for “{query}”</strong>
          <span>Try a project name, a technology or a page.</span>
        </CommandEmpty>
        {query.trim() && (
          <>
            <CommandGroup className="scene-choices" heading="Home cover">
              {(Object.keys(scenes) as Scene[]).map((key) => {
                const option = scenes[key];
                return (
                  <CommandItem
                    key={key}
                    value={option.title}
                    className="scene-choice"
                    data-active={scene === key}
                    keywords={[
                      "appearance",
                      "preferences",
                      "settings",
                      "home cover",
                      "landscape",
                      "background",
                      "scene",
                      "mountains",
                      key === "ladakh" ? "campfire" : "Kashmir shikara",
                    ]}
                    onSelect={() => {
                      if (key === scene) return;
                      feedback("select");
                      setScene(key);
                      track("cover_changed", { cover: key });
                    }}
                  >
                    <Image
                      key={dark ? "night" : "day"}
                      src={(dark ? option.night : option.day).replace(".webp", "-compact.webp")}
                      alt=""
                      width={240}
                      height={80}
                      unoptimized
                    />
                    <span>
                      {option.title}
                      {scene === key && <Check aria-label="Selected" />}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandGroup className="appearance-options" heading="Appearance">
              <CommandItem
                value="Theme"
                keywords={[
                  "appearance",
                  "preferences",
                  "settings",
                  "switch to light mode",
                  "switch to dark mode",
                  "toggle theme",
                ]}
                onSelect={() => {
                  feedback("toggle");
                  switchTheme();
                }}
              >
                {dark ? <Moon /> : <Sun />}
                <span>Theme</span>
                <span className="setting-value">{dark ? "Dark" : "Light"}</span>
              </CommandItem>
              <CommandItem
                value="Snowfall"
                keywords={["appearance", "preferences", "settings", "snow", "winter", "flakes"]}
                onSelect={() => {
                  feedback("toggle");
                  setSnow(snow === "on" ? "off" : "on");
                }}
              >
                <Snowflake />
                <span>Snowfall</span>
                <span className="setting-value motion-reduce:hidden">
                  {snow === "on" ? "On" : "Off"}
                </span>
                <span className="setting-value motion-safe:hidden">
                  {snow === "on" ? "Reduced motion" : "Off"}
                </span>
                <span aria-hidden className="preference-switch" data-on={snow === "on"} />
              </CommandItem>
              <CommandItem
                value="Sound and haptics"
                data-feedback-toggle
                keywords={[
                  "appearance",
                  "preferences",
                  "settings",
                  "mute",
                  "unmute",
                  "volume",
                  "feedback",
                  "audio",
                  "turn on sound",
                  "turn off sound",
                ]}
                onSelect={toggle}
              >
                {enabled ? <Volume2 /> : <VolumeX />}
                <span>Sound &amp; haptics</span>
                <span className="setting-value">{enabled ? "On" : "Off"}</span>
                <span aria-hidden className="preference-switch" data-on={enabled} />
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Accessibility">
              <CommandItem
                value="Single-key shortcuts"
                keywords={["appearance", "keyboard", "settings", "accessibility", "hotkeys"]}
                onSelect={() => setShortcuts(shortcuts === "on" ? "off" : "on")}
              >
                <Keyboard />
                <span>Single-key shortcuts</span>
                <span className="setting-value">{shortcuts === "on" ? "On" : "Off"}</span>
                <span aria-hidden className="preference-switch" data-on={shortcuts === "on"} />
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Cursor companion">
              {followers.map(([value, title]) => (
                <CommandItem
                  key={value}
                  value={title}
                  keywords={[
                    "appearance",
                    "preferences",
                    "settings",
                    "cursor companion",
                    "cursor follower",
                  ]}
                  onSelect={() => {
                    feedback("select");
                    setFollowerType(value);
                  }}
                >
                  {value === "off" ? <MousePointer2 /> : <Cat />}
                  <span>{title}</span>
                  {value === followerType && <Check className="ml-auto" aria-label="Active" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        <CommandGroup heading="Navigate">
          {navigation.slice(0, 3).map(renderPage)}
          {!query.trim() && (
            <CommandItem value="Appearance" className="appearance-link" onSelect={showAppearance}>
              <Palette />
              <span>Appearance</span>
              <Image
                src={(dark ? scenes[scene].night : scenes[scene].day).replace(
                  ".webp",
                  "-compact.webp",
                )}
                alt=""
                width={72}
                height={24}
                unoptimized
              />
              <ChevronRight />
            </CommandItem>
          )}
          {navigation.slice(3).map(renderPage)}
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
  const [shortcuts] = useShortcuts();
  const [open, setOpen] = useState(false);
  const changeOpen = useCallback((value: boolean) => {
    feedback(value ? "expand" : "collapse");
    if (value) track("command_menu_opened");
    setOpen(value);
  }, []);
  const router = useRouter();
  const switchTheme = useThemeSwitch();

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
      if (open || event.repeat) return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest(
            'input, textarea, select, [role="menu"], [role="dialog"], [role="textbox"]',
          ))
      )
        return;
      if (key === "d" && event.shiftKey && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        switchTheme();
        return;
      }
      if (shortcuts === "off" || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (key === "/") {
        event.preventDefault();
        changeOpen(true);
        return;
      }
      const page = navigation.find((item) => item.key === key);
      if (page) {
        track("shortcut_used", { destination: page.href });
        if (page.href.includes("#")) feedback("section");
        router.push(page.href);
      }
      if (key === "t" || key === "d") {
        feedback("toggle");
        switchTheme();
      }
    }
    window.addEventListener(searchEvent, show);
    document.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener(searchEvent, show);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, router, switchTheme, changeOpen, shortcuts]);

  return (
    <CommandDialog open={open} onOpenChange={changeOpen}>
      <PaletteResults {...index} close={() => setOpen(false)} />
    </CommandDialog>
  );
}
