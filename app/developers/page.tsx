import { portfolioImage } from "@/lib/social-image";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Developer Portal & API Docs | Zuhaib Rashid",
  description:
    "Official Developer Portal and Agent Documentation for Zuhaib Rashid's portfolio APIs, OpenAPI specs, and MCP integration tools.",
  keywords: [
    "Zuhaib Rashid Developer Portal",
    "Zuhaib Rashid API",
    "OpenAPI Spec",
    "MCP Server",
    "AI Agent Tools",
    "Developer Console",
  ],
  openGraph: {
    images: [portfolioImage],
    title: "Developer Portal & API Docs | Zuhaib Rashid",
    description:
      "Official Developer Portal and Agent Documentation for Zuhaib Rashid's portfolio APIs.",
    url: "https://www.zuhaibrashid.com/developers",
  },
};

const resources = [
  ["OpenAPI specification", "/openapi.json"],
  ["Portfolio for language models", "/llms.txt"],
  ["Agent guide", "/agents.md"],
  ["Authentication", "/auth.md"],
];

export default function DevelopersPage() {
  return (
    <article className="archive journal">
      <h1>Developer portal</h1>
      <p>
        Explore the portfolio API or connect an MCP client. The public GitHub endpoints accept
        requests without an API key. Check the rate limit headers before polling.
      </p>
      <h2>GitHub activity</h2>
      <p>
        Open either endpoint to inspect the JSON response. The versioned endpoint supports
        pagination.
      </p>
      {["/api/v1/github?page=1&limit=100", "/api/github"].map((path) => (
        <a href={path} className="directory-link" key={path} target="_blank" rel="noreferrer">
          <code className="text-[var(--lake)]">GET</code>
          <code className="break-all">{path}</code>
          <ArrowUpRight size={15} />
        </a>
      ))}
      <pre className="my-6 whitespace-pre-wrap break-all rounded-lg border bg-[var(--panel)] p-4 text-sm">
        <code>
          curl &quot;https://www.zuhaibrashid.com/api/v1/github?page=1&amp;limit=100&quot;
        </code>
      </pre>
      <h2>Model Context Protocol</h2>
      <p>
        Use <code className="break-all">https://www.zuhaibrashid.com/api/mcp</code> as the server
        address. Send JSON-RPC requests by POST. The server exposes <code>get_projects</code>,{" "}
        <code>get_blog_posts</code> and <code>get_github_stats</code>.
      </p>
      <h2>Portfolio search</h2>
      <p>
        <a href="/ask?q=Traceora" className="underline">GET /ask?q=Traceora</a> searches the published
        catalog and returns matching summaries and links as server-sent events. You can also POST
        JSON with a <code>q</code> field or a chat-style <code>messages</code> array.
      </p>
      <h2>Reference</h2>
      {resources.map(([name, href]) => (
        <a href={href} key={href} className="directory-link" target="_blank" rel="noreferrer">
          <strong>{name}</strong> {href} <ArrowUpRight size={15} />
        </a>
      ))}
    </article>
  );
}
