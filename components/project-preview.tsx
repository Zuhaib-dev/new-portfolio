"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProjectPreview({
  slug,
  image,
  title = "",
  priority = false,
  sizes = "(max-width: 680px) 94vw, 630px",
}: {
  slug: string;
  image: string;
  title?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <div className="preview" data-project={slug} data-status={state}>
      {state === "error" ? (
        <span>Preview unavailable</span>
      ) : (
        <Image
          sizes={sizes}
          src={image}
          alt={title}
          fill
          priority={priority}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
        />
      )}
    </div>
  );
}
