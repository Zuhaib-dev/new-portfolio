import { Settings, Monitor, Terminal, ArrowRight } from "lucide-react";
import Link from "next/link";

const items = [
  {
    icon: Settings,
    title: "Gear",
    description: "Tools, devices, and software I use to get work done.",
    href: "/gears",
  },
  {
    icon: Monitor,
    title: "Setup",
    description: "VSCode / Cursor configuration and extensions guide.",
    href: "/setup",
  },
  {
    icon: Terminal,
    title: "Terminal",
    description: "Zsh, Starship, Fastfetch, and shell configuration.",
    href: "/terminal",
  },
];

export default function Development() {
  return (
    <div id="development">
      {items.map(({ title, description, href, icon: Icon }) => (
        <Link key={href} className="directory-link" href={href}>
          <Icon size={18} />
          <span>
            <strong>{title}</strong>
            {description}
          </span>
          <ArrowRight size={15} />
        </Link>
      ))}
    </div>
  );
}
