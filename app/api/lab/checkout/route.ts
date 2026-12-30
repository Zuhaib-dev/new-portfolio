import { DatabaseSync } from "node:sqlite";

export const runtime = "nodejs";

// Each request owns its small sample inventory. No payment or personal data is involved.
export async function POST(request: Request) {
  const traceId = request.headers.get("x-traceora-traceid");
  const departure = new URL(request.url).searchParams.get("departure");
  if (
    !traceId ||
    !/^trace_[a-f0-9]{12}$/.test(traceId) ||
    (departure !== "sunset" && departure !== "sunrise")
  )
    return Response.json({ error: "Invalid demo request" }, { status: 400 });
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(
      "CREATE TABLE sailings (id TEXT PRIMARY KEY, seats INTEGER); INSERT INTO sailings VALUES ('sunset', 0), ('sunrise', 1)",
    );
    const start = performance.now();
    const result = db
      .prepare("UPDATE sailings SET seats = seats - 1 WHERE id = ? AND seats > 0")
      .run(departure);
    const duration = performance.now() - start;
    const booked = result.changes === 1;
    return Response.json(
      { traceId, booked, duration, rows: result.changes },
      {
        status: booked ? 201 : 409,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } finally {
    db.close();
  }
}
