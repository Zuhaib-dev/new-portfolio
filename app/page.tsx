import Hero from "@/components/hero";
import Experience from "@/components/experience";
import Education from "@/components/education";
import Skills from "@/components/skills";
import Projects from "@/components/projects";
import GithubStats from "@/components/github-stats";
import FeaturedBlogs from "@/components/featured-blogs";
import Link from "next/link";
import { BookOpen, Clapperboard, Monitor, Settings, Terminal } from "lucide-react";
import Contact from "@/components/contact";
import { SectionIndex } from "@/components/header";

const shortcuts = [
  { href: "/gears", icon: Settings, title: "Gear", id: "development" },
  { href: "/setup", icon: Monitor, title: "Setup" },
  { href: "/terminal", icon: Terminal, title: "Terminal" },
  { href: "/books", icon: BookOpen, title: "Books", id: "personal-life" },
  { href: "/movies", icon: Clapperboard, title: "Movies" },
];

export default function Home() {
  return (
    <div className="portfolio">
      <SectionIndex />
      <Hero />
      <GithubStats />
      <Experience />
      <Projects />
      <Skills />
      <FeaturedBlogs />
      <Education />
      <Contact />
      <nav className="chapter shortcuts" id="more" aria-label="More from Zuhaib">
        {shortcuts.map(({ id, href, icon: Icon, title }) => (
          <Link key={href} id={id} href={href}>
            <Icon size={16} aria-hidden />
            {title}
          </Link>
        ))}
      </nav>
    </div>
  );
}
