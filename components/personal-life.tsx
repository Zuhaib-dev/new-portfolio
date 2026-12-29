import { BookOpen, Clapperboard, ArrowRight } from "lucide-react";
import Link from "next/link";

const items = [
  {
    icon: BookOpen,
    title: "Books",
    description: "Books that have influenced my thinking and growth.",
    href: "/books",
  },
  {
    icon: Clapperboard,
    title: "Movies",
    description: "Movies and shows that have inspired and entertained me.",
    href: "/movies",
  },
];

export default function PersonalLife() {
  return (
    <div id="personal-life">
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
