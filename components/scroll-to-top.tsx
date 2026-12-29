"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 300);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return visible ? (
    <button
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0 })}
      className="fixed bottom-4 right-4 z-40 grid size-10 place-items-center rounded-full border bg-background text-foreground transition-colors hover:bg-muted"
    >
      <ArrowUp size={17} />
    </button>
  ) : null;
}
