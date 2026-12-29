"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="archive journal">
      <h1>This page couldn’t load.</h1>
      <p>Please try again or return to the homepage.</p>
      <Button className="rounded-full" onClick={reset}>
        Try again
      </Button>
      <a className="ml-5 text-sm underline" href="/">
        Home
      </a>
    </div>
  );
}
