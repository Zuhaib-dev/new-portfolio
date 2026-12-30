import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter, EventStore } from "@traceora/core";
import { POST } from "../app/api/lab/checkout/route.ts";

function checkout(departure, id) {
  return POST(
    new Request("https://example.org/api/lab/checkout?departure=" + departure, {
      method: "POST",
      headers: id ? { "x-traceora-traceid": id } : {},
    }),
  );
}
test("lab returns a correlated sold-out trace and resets demo inventory per request", async () => {
  const trace = new EventEmitter(new EventStore(8)).startTrace("Test");
  for (const departure of ["sunset", "sunrise", "sunrise"]) {
    const booked = departure === "sunrise";
    const response = await checkout(departure, trace.traceId);
    assert.equal(response.status, booked ? 201 : 409);
    const result = await response.json();
    assert.equal(result.traceId, trace.traceId);
    assert.equal(result.booked, booked);
    assert.equal(result.rows, Number(booked));
    assert.ok(result.duration >= 0);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});
test("lab requires a valid departure and trace header", async () => {
  for (const args of [["noon", "trace_0123456789ab"], ["sunrise"], ["sunrise", "bad-id"]]) {
    assert.equal((await checkout(...args)).status, 400);
  }
});
