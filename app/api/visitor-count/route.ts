import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { visitCount, visitTotal } from "@/lib/visits";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
const production =
  process.env.VERCEL_ENV === "production" ||
  (!process.env.VERCEL_ENV && !!process.env.VISITOR_COUNTER_KEY);
let previewVisits = 0;

async function handle(request: Request, increment: boolean) {
  if (
    increment &&
    (request.headers.get("x-portfolio-visit") !== "1" ||
      request.headers.get("sec-fetch-site") === "cross-site")
  ) {
    return Response.json({ error: "Invalid visit" }, { status: 403, headers });
  }
  const limit = rateLimit(
    getClientIp(request),
    increment ? "visit" : "visit-read",
    increment ? 10 : 60,
    60000,
  );
  if (limit.limited) {
    return Response.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { ...headers, "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) },
      },
    );
  }
  // Development and preview deployments never inflate the public total.
  if (!production) {
    if (increment) previewVisits++;
    return Response.json({ ...visitTotal(previewVisits), preview: true }, { headers });
  }
  try {
    const count = await visitCount(
      increment,
      process.env.VISITOR_COUNTER_KEY || "zuhaibrashid_portfolio_home_v1",
    );
    return Response.json(visitTotal(count), { headers });
  } catch {
    return Response.json({ error: "Visit count unavailable" }, { status: 503, headers });
  }
}

export function GET(request: Request) {
  return handle(request, false);
}

export function POST(request: Request) {
  return handle(request, true);
}
