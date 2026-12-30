"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          display: "grid",
          placeItems: "center",
          minHeight: "100vh",
          background: "#060607",
          color: "#f5f5f6",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main style={{ padding: 24 }}>
          <p>Zuhaib Rashid</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            This page couldn’t load.
          </h1>
          <button
            onClick={reset}
            style={{
              cursor: "pointer",
              borderRadius: 24,
              border: 0,
              padding: "14px 22px",
              font: "inherit",
            }}
          >
            Try again
          </button>
          <a href="/" style={{ color: "#a9b7ff", marginLeft: 20 }}>
            Go home
          </a>
        </main>
      </body>
    </html>
  );
}
