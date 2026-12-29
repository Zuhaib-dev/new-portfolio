"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";

export default function ArticleOutline({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const headings = items
      .map(({ id }) => document.getElementById(id))
      .filter((node): node is HTMLElement => !!node);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > window.innerHeight * 0.3) break;
        current = heading.id;
      }
      setActive(current);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);
  if (items.length < 2) return null;
  const links = items.map((item) => (
    <a
      href={"#" + item.id}
      key={item.id}
      aria-current={item.id === active ? "location" : undefined}
    >
      {item.title}
    </a>
  ));
  return (
    <nav className="article-outline" aria-label="On this page">
      <details>
        <summary>
          <ListTree size={15} />
          On this page
        </summary>
        {links}
      </details>
      <div>
        <strong>On this page</strong>
        {links}
      </div>
    </nav>
  );
}
