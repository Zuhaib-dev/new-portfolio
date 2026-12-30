import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import manifest from "../public/.well-known/mcp.json";
import { GET as githubStats } from "@/app/api/v1/github/route";
import { articles, projectList } from "./portfolio-catalog";

const rpc = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.number().int(), z.string()]).optional(),
  method: z.string(),
  params: z.record(z.unknown()).optional(),
});
const limit = z.number().int().min(1).max(100);
const schemas = {
  get_projects: z.object({ category: z.string().max(80).optional() }).strict(),
  get_blog_posts: z.object({ limit: limit.default(10) }).strict(),
  get_github_stats: z
    .object({ limit: limit.default(100), cursor: z.string().min(1).max(24).optional() })
    .strict(),
};
const versions = ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"];
const tools = manifest.tools.map(({ name, description, inputSchema }) => ({
  name,
  description,
  inputSchema,
  annotations: { readOnlyHint: true },
}));

export function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return (
    !origin ||
    origin === new URL(request.url).origin ||
    [
      "https://www.zuhaibrashid.com",
      "https://zuhaibrashid.com",
      "https://zuhaib-dev.vercel.app",
    ].includes(origin)
  );
}

export async function mcpResponse(request: Request) {
  if (!allowedOrigin(request)) return new Response(null, { status: 403 });
  const version = request.headers.get("mcp-protocol-version");
  if (version && !versions.includes(version)) return new Response(null, { status: 400 });
  const raw = await request.json().catch(() => undefined);
  const parsed = rpc.safeParse(raw);
  const id = parsed.success ? parsed.data.id : undefined;
  const error = (code: number, message: string) =>
    Response.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
  const ok = (result: unknown) => Response.json({ jsonrpc: "2.0", id, result });
  if (raw === undefined) return error(-32700, "Parse error");
  if (!parsed.success) return error(-32600, "Invalid request");
  if (id === undefined) return new Response(null, { status: 202 });
  const { method, params = {} } = parsed.data;
  switch (method) {
    case "initialize":
      return ok({
        protocolVersion:
          versions.find((v) => v === params.protocolVersion) ?? manifest.protocolVersion,
        capabilities: manifest.capabilities,
        serverInfo: { name: manifest.name, version: manifest.version },
        instructions: manifest.instructions,
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools });
    case "resources/list":
      return ok({ resources: manifest.resources });
    case "resources/read": {
      const resource = manifest.resources.find((r) => r.uri === params.uri);
      if (!resource) return error(-32002, "Resource not found");
      const { uri, mimeType } = resource;
      try {
        const text = await readFile(join(process.cwd(), "public", new URL(uri).pathname), "utf8");
        return ok({ contents: [{ uri, mimeType, text }] });
      } catch {
        return error(-32603, "Resource unavailable");
      }
    }
    case "tools/call": {
      const args = params.arguments === undefined ? {} : params.arguments;
      const invalid = () => error(-32602, "Invalid tool arguments");
      const output = (value: unknown) =>
        ok({ content: [{ type: "text", text: JSON.stringify(value) }] });
      switch (params.name) {
        case "get_projects": {
          const result = schemas.get_projects.safeParse(args);
          return result.success ? output(projectList(result.data.category)) : invalid();
        }
        case "get_blog_posts": {
          const result = schemas.get_blog_posts.safeParse(args);
          return result.success ? output(articles.slice(0, result.data.limit)) : invalid();
        }
        case "get_github_stats": {
          const result = schemas.get_github_stats.safeParse(args);
          if (!result.success) return invalid();
          const { limit, cursor } = result.data;
          const url = new URL("/api/v1/github", request.url);
          url.searchParams.set("limit", String(limit));
          if (cursor) {
            const page = Buffer.from(cursor, "base64").toString("utf8");
            if (!/^[1-9]\d{0,6}$/.test(page) || Buffer.from(page).toString("base64") !== cursor)
              return invalid();
            url.searchParams.set("cursor", cursor);
          }
          const stats = await githubStats(new Request(url));
          if (!stats.ok)
            return ok({
              isError: true,
              content: [{ type: "text", text: "GitHub statistics are temporarily unavailable." }],
            });
          return output(await stats.json());
        }
        default:
          return error(-32602, "Unknown tool");
      }
    }
    default:
      return error(-32601, "Method not found");
  }
}

// Legacy SSE sessions are best-effort on serverless hosts. POST /api/mcp is stateless.
declare global {
  var mcpSessions: Map<string, ReadableStreamDefaultController<Uint8Array>> | undefined;
}
export const sessions = (globalThis.mcpSessions ??= new Map<
  string,
  ReadableStreamDefaultController<Uint8Array>
>());
