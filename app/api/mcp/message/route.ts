import { mcpResponse, sessions } from "@/lib/portfolio-mcp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const id = new URL(request.url).searchParams.get("sessionId");
  if (!id) return Response.json({ error: "Invalid session" }, { status: 400 });
  const response = await mcpResponse(request);
  const controller = sessions.get(id);
  if (!controller || response.status !== 200) return response;
  const data = await response.text();
  try {
    controller.enqueue(new TextEncoder().encode("event: message\ndata: " + data + "\n\n"));
    return new Response(null, { status: 202 });
  } catch {
    sessions.delete(id);
    return new Response(data, { headers: { "Content-Type": "application/json" } });
  }
}
