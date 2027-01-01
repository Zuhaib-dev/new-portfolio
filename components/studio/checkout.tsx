"use client";
import { track } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import { EventEmitter, EventStore, createDiagnosticReport, type TraceEvent } from "@traceora/core";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Database,
  Download,
  Globe,
  LoaderCircle,
  MousePointer2,
  RotateCcw,
  SquareMousePointer,
  Sunrise,
  Sunset,
  Waypoints,
} from "lucide-react";
import { feedback } from "../sound-provider";
import { LakeTicket } from "./examples/ticket";

const stages = [
  [MousePointer2, "Checkout clicked", "A new trace starts in the browser."],
  [Globe, "POST /api/lab/checkout", "The request carries the trace ID in a header."],
  [Database, "Check seat inventory", "SQLite can reserve a seat only if one is available."],
  [Waypoints, "Server response", "The API returns the result of the database update."],
  [SquareMousePointer, "Update the ticket", "React shows the outcome for this departure."],
] as const;

export function Checkout() {
  const [sunrise, setSunrise] = useState(false);
  const [events, setEvents] = useState<TraceEvent[]>([]);
  const [result, setResult] = useState<"idle" | "running" | "booked" | "sold" | "error">("idle");
  const [detail, setDetail] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);
  const busy = result === "running",
    success = result === "booked",
    sold = result === "sold",
    failed = result === "error";
  useEffect(
    () => () => {
      controller.current?.abort();
      controller.current = null;
    },
    [],
  );
  function reset(next: boolean) {
    setSunrise(next);
    setEvents([]);
    setResult("idle");
    setDetail(null);
    feedback("select");
  }
  async function checkout(morning: boolean) {
    if (busy || controller.current) return;
    setSunrise(morning);
    setResult("running");
    setDetail(null);
    feedback("select");
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), 10000);
    const store = new EventStore(8);
    const emitter = new EventEmitter(store);
    const trace = emitter.startTrace("Checkout");
    const url = "/api/lab/checkout?departure=" + (morning ? "sunrise" : "sunset");
    const req = trace.emit({
      type: "NETWORK_REQUEST",
      source: "window.fetch",
      metadata: { method: "POST", url },
    });
    setEvents(store.getAll());
    const start = performance.now();
    try {
      const res = await trace.fetch(url, { method: "POST", signal: abort.signal });
      const data = await res.json();
      if (controller.current !== abort) return;
      const duration = performance.now() - start;
      if (data.traceId !== trace.traceId || ![201, 409].includes(res.status))
        throw new Error("Missing lab trace");
      trace.emit({
        type: "DATABASE_QUERY",
        parentId: req.id,
        source: "SQLite: sailings",
        duration: data.duration,
        metadata: { operation: "update", server: true, rows: data.rows },
      });
      trace.emit({
        type: "NETWORK_RESPONSE",
        parentId: req.id,
        source: "window.fetch",
        duration,
        metadata: { method: "POST", url, status: res.status, ok: res.ok },
      });
      trace.emit({
        type: "STATE_CHANGE",
        source: data.booked ? "Seat reserved" : "Sold out",
        metadata: { status: res.status },
      });
      setResult(data.booked ? "booked" : "sold");
      track("lab_checkout", { result: data.booked ? "booked" : "sold_out" });
      feedback(data.booked ? "success" : "error");
      setDetail(2);
    } catch {
      if (controller.current !== abort) return;
      trace.emit({
        type: "NETWORK_ERROR",
        parentId: req.id,
        source: "window.fetch",
        duration: performance.now() - start,
      });
      setResult("error");
      feedback("error");
    } finally {
      clearTimeout(timer);
      if (controller.current === abort) {
        controller.current = null;
        setEvents(store.getAll());
      }
    }
  }
  function download() {
    const report = createDiagnosticReport(events);
    const href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = "dal-lake-" + events[0].traceId + ".json";
    a.click();
    track("lab_report_downloaded");
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    feedback("copied");
  }
  const notes = [
    "Traceora assigned this click a unique ID. The remaining events share it.",
    failed || busy
      ? "trace.fetch sent the ID in X-Traceora-TraceId."
      : "trace.fetch sent the ID in X-Traceora-TraceId. The server echoed it back for verification.",
    success
      ? "One row changed. The sunrise departure had one seat left, so SQLite reserved it."
      : "Zero rows changed. The sunset departure has no seats left. Try the sunrise boat.",
    success
      ? "201 Created. The API confirmed the sample booking."
      : "409 Conflict. The server received the request, but there was no seat to reserve.",
    success
      ? "The interface confirms the reservation. The sample database closes after each request."
      : "The ticket stays visible so you can pick the other departure without starting over.",
  ];
  return (
    <>
      <section className="bench" aria-label="Sample checkout">
        <div className="choices" role="group" aria-label="Departure">
          <button disabled={busy} aria-pressed={!sunrise} onClick={() => reset(false)}>
            <Sunset />
            Sunset
          </button>
          <button disabled={busy} aria-pressed={sunrise} onClick={() => reset(true)}>
            <Sunrise />
            Sunrise
          </button>
        </div>
        <div className="ticket-space">
          <LakeTicket sunrise={sunrise} />
        </div>
        <button
          className="solid"
          aria-disabled={busy}
          onClick={() => (success ? reset(false) : checkout(sold ? true : sunrise))}
        >
          {busy ? (
            <>
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
              Checking seats…
            </>
          ) : success ? (
            <>
              <RotateCcw />
              Start over
            </>
          ) : (
            <>
              {sold ? "Try sunrise" : failed ? "Try again" : "Book a seat"}
              <ArrowRight />
            </>
          )}
        </button>
        <p role="status" className={sold || failed ? "negative" : success ? "positive" : ""}>
          {sold
            ? "Sunset is sold out. The morning boat has a seat."
            : success
              ? "Seat reserved for 6:15 am in the demo."
              : failed
                ? "Couldn’t reach the demo. Check your connection."
                : "Demo only. No payment or real reservation."}
        </p>
      </section>
      <section className="trace" aria-label="Traceora events">
        <div className="tool-line">
          <h2>Request trace</h2>
          {events.length && !busy ? (
            <button onClick={download}>
              <Download />
              Export JSON
            </button>
          ) : (
            <span>{busy ? "Waiting for server…" : "Ready to capture"}</span>
          )}
        </div>
        {events[0] && <code className="trace-id">{events[0].traceId}</code>}
        <ol>
          {stages.map(([Icon, name, help], i) => {
            const e = events[i],
              error = e?.type === "NETWORK_ERROR",
              open = detail === i;
            if (failed && !e) return null;
            const title = error
              ? "Connection failed"
              : i === 3 && e
                ? success
                  ? "201 Created"
                  : "409 Conflict"
                : i === 4 && e
                  ? success
                    ? "Booking confirmed"
                    : "Sold out"
                  : name;
            return (
              <li key={i} className={e ? "captured" : ""}>
                <button
                  disabled={!e}
                  aria-expanded={!!e && open}
                  onClick={() => {
                    setDetail(open ? null : i);
                    feedback(open ? "collapse" : "expand");
                  }}
                >
                  <Icon />
                  <span
                    className={
                      error || (sold && i > 2) ? "negative" : success && i > 2 ? "positive" : ""
                    }
                  >
                    {title}
                  </span>
                  <small>
                    {e?.duration != null ? (
                      (e.duration < 0.01 ? "<0.01" : e.duration.toFixed(2)) + " ms"
                    ) : e ? (
                      <Check />
                    ) : (
                      ["Browser", "Network", "Database", "Network", "Browser"][i]
                    )}
                  </small>
                  {e && <ChevronDown />}
                </button>
                {open && e && (
                  <div className="trace-note">
                    <p>
                      {error
                        ? "The browser received no usable result. Retry when connected."
                        : notes[i] || help}
                    </p>
                    {i === 2 && !error && (
                      <code>
                        UPDATE sailings SET seats = seats - 1 WHERE id = ? AND seats &gt; 0
                      </code>
                    )}
                    <small>{e.type}</small>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <p className="caption">
          Each run uses a fresh in-memory SQLite database. Request time includes the database
          update.
        </p>
      </section>
    </>
  );
}
