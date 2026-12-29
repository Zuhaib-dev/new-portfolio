"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProjectPreview({
  slug,
  image,
  title = "",
  priority = false,
}: {
  slug: string;
  image: string;
  title?: string;
  priority?: boolean;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <div className="preview" data-project={slug} data-status={state}>
      {state === "error" ? (
        <span>Preview unavailable</span>
      ) : (
        <Image
          unoptimized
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
