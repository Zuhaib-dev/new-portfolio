import { allowedOrigin, mcpResponse, sessions } from "@/lib/portfolio-mcp";

export const dynamic = "force-dynamic";
export const POST = mcpResponse;

export function GET(request: Request) {
  if (!allowedOrigin(request)) return new Response(null, { status: 403 });
  const sessionId = crypto.randomUUID();
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval>;
  function close() {
    clearInterval(interval);
    sessions.delete(sessionId);
    request.signal.removeEventListener("abort", close);
  }
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      sessions.set(sessionId, controller);
      const endpoint = "/api/mcp/message?sessionId=" + sessionId;
      controller.enqueue(encoder.encode("event: endpoint\ndata: " + endpoint + "\n\n"));
      interval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(":\n\n"));
        } catch {
          close();
        }
      }, 15000);
      request.signal.addEventListener("abort", close, { once: true });
    },
    cancel: close,
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store, no-transform" },
  });
}
