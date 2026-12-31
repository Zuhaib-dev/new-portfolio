import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FaGithub, FaXTwitter, FaLinkedinIn } from "react-icons/fa6";
import { SiLeetcode } from "react-icons/si";

const profiles = [
  { title: "GitHub", href: "https://github.com/Zuhaib-dev", icon: FaGithub },
  { title: "X", href: "https://x.com/xuhaib_x9", icon: FaXTwitter },
  {
    title: "LinkedIn",
    href: "https://www.linkedin.com/in/zuhaib-rashid-661345318/",
    icon: FaLinkedinIn,
  },
  { title: "LeetCode", href: "https://leetcode.com/u/yN1fTR7Ffv/", icon: SiLeetcode },
];

export default function AboutClient() {
  return (
    <article className="archive">
      <Image
        className="rounded-xl mb-5"
        src="/profilePic.webp"
        alt="Zuhaib Rashid"
        width={82}
        height={82}
      />
      <h1>Hi, I’m Zuhaib.</h1>
      <div className="space-y-5 text-[var(--ink)] leading-7 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
        <p>
          I’m a full stack developer in Srinagar, Kashmir (UTC+5:30). I study computer applications
          at Cluster University of Srinagar.
        </p>
        <p>
          When I built <Link href="/projects/rydexx">Rydexx</Link>, the trickiest part of the
          booking form was what happened when two people tried to rent the same vehicle on the same
          dates. That’s the kind of problem I like working on, where a small detail on the screen
          depends on a decision in the database.
        </p>
        <p>
          I work mostly with React, Next.js, TypeScript and Tailwind CSS. On the server I use
          Node.js, MongoDB, PostgreSQL and Docker. I’m also exploring how to bring AI tools into the
          development workflow.
        </p>
        <p>
          I write about what I’m learning on <Link href="/blogs">my blog</Link>. If you’re looking
          for an engineer, <Link href="/#contact">get in touch</Link>.
        </p>
      </div>
      <nav aria-label="Social profiles" className="mt-8">
        {profiles.map(({ title, href, icon: Icon }) => (
          <a key={href} className="directory-link" href={href} target="_blank" rel="noreferrer">
            <Icon size={18} aria-hidden /> <strong>{title}</strong>
            <ArrowUpRight size={14} />
          </a>
        ))}
      </nav>
    </article>
  );
}
