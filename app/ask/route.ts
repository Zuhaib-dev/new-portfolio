import { answerQuestion } from "@/lib/portfolio-catalog";

async function ask(request: Request) {
  let query: unknown = new URL(request.url).searchParams.get("q");
  if (request.method === "POST") {
    const body = await request.json().catch(() => null);
    query = body?.q ?? (Array.isArray(body?.messages) ? body.messages.at(-1)?.content : null);
  }
  if (typeof query !== "string" || !query.trim() || query.length > 500)
    return Response.json({ error: "Send a question of 1 to 500 characters." }, { status: 400 });

  const answer = answerQuestion(query.trim());
  const id = "portfolio-" + crypto.randomUUID();
  const created = Math.floor(Date.now() / 1000);
  function chunk(content?: string) {
    const data = {
      id,
      created,
      model: "portfolio-search",
      object: "chat.completion.chunk",
      choices: [
        { index: 0, delta: content ? { content } : {}, finish_reason: content ? null : "stop" },
      ],
    };
    return "data: " + JSON.stringify(data) + "\n\n";
  }
  return new Response(chunk(answer) + chunk() + "data: [DONE]\n\n", {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export { ask as GET, ask as POST };
