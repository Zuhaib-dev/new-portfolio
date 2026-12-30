import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const username = "Zuhaib-dev";
  const idempotencyKey = req.headers.get("idempotency-key") || req.headers.get("x-idempotency-key");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-RateLimit-Limit": "60",
    "X-RateLimit-Remaining": "59",
    "X-RateLimit-Reset": String(Math.floor(Date.now() / 1000) + 3600),
    "RateLimit-Limit": "60",
    "RateLimit-Remaining": "59",
    "RateLimit-Reset": "3600",
    "X-API-Version": "v1",
  };

  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  try {
    const request = () =>
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`, {
        signal: AbortSignal.timeout(4500),
        next: { revalidate: 3600 },
        headers: {
          Accept: "application/vnd.github.v3+json",
        },
      });

    const res = await request().catch(request);
    if (!res.ok) {
      return NextResponse.json(
        {
          error: {
            code: "UPSTREAM_ERROR",
            message: "Failed to fetch from GitHub API",
            status: res.status,
          },
          stars: 0,
          forks: 0,
        },
        { status: res.status, headers },
      );
    }

    const repos = await res.json();
    let starsCount = 0;
    let forksCount = 0;

    repos.forEach((repo: any) => {
      starsCount += repo.stargazers_count || 0;
      forksCount += repo.forks_count || 0;
    });

    return NextResponse.json(
      {
        stars: starsCount,
        forks: forksCount,
        reposCount: repos.length,
        version: "v1",
      },
      { headers },
    );
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.message === "fetch failed")
    ) {
      console.warn("GitHub request unavailable", error.name);
      return NextResponse.json(
        { error: { code: "UPSTREAM_UNAVAILABLE", message: "GitHub is temporarily unavailable." } },
        { status: 503, headers: { ...headers, "Retry-After": "15", "Cache-Control": "no-store" } },
      );
    }
    console.error("GitHub API Error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Internal server error fetching GitHub stats",
          status: 500,
        },
        stars: 0,
        forks: 0,
      },
      { status: 500, headers },
    );
  }
}
