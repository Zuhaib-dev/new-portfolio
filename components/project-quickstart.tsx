"use client";
import { feedback } from "./sound-provider";

import { useEffect, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import type { Project } from "@/lib/projects-data";

export function ProjectQuickstart({ slug, quickstart }: Pick<Project, "quickstart" | "slug">) {
  const [result, setResult] = useState<{ index: number; success: boolean } | null>(null);
  useEffect(() => {
    if (!result?.success) return;
    const timeout = window.setTimeout(() => setResult(null), 1800);
    return () => window.clearTimeout(timeout);
  }, [result]);

  if (!quickstart) return null;

  const copyCode = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      feedback("copied");
      setResult({ index, success: true });
    } catch {
      feedback("error");
      setResult({ index, success: false });
    }
  };

  return (
    <section className="chapter mb-10 border-y border-dashed !px-0">
      <div className="mb-4">
        <h2 id="quickstart" className="mb-3">
          Quickstart
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {quickstart.intro}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">Dependencies</span>
          {quickstart.dependencies.map((dependency) => (
            <span
              key={dependency}
              className="rounded-full border border-border/60 bg-background/70 px-2.5 py-1 font-mono text-[11px] text-foreground/80"
            >
              {dependency}
            </span>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {result?.success && `Copied step ${result.index + 1}.`}
      </p>
      <ol className="divide-y divide-border/40">
        {quickstart.steps.map((step, index) => {
          const copied = result?.index === index && result.success;
          return (
            <li key={step.title} className="grid grid-cols-1 gap-4 py-6">
              <div>
                <h3 className="mb-1 text-base font-medium">
                  <span className="mr-3 font-mono text-sm text-[var(--lake)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
              <div className="relative min-w-0 overflow-hidden rounded-xl border border-border/50 bg-[#0b0b10]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-3 py-2">
                  <span className="flex items-center gap-2 font-mono text-xs text-white/65">
                    {step.language === "shell" ? <Terminal className="h-3 w-3" /> : null}
                    {step.language}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCode(step.code, index)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                    aria-label={copied ? "Copied code" : `Copy ${step.title}`}
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                {result?.index === index && !result.success && (
                  <p role="alert" className="px-4 pt-3 text-sm text-white">
                    Copy failed. Select the code below to copy it manually.
                  </p>
                )}
                <pre className="max-w-full overflow-x-auto p-4 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  <code>{step.code}</code>
                </pre>
              </div>
            </li>
          );
        })}
      </ol>

      {slug === "flourish-ui" && (
        <p className="border-t border-border/40 py-4 text-xs text-muted-foreground">
          Run{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
            pnpm dlx shadcn@latest init
          </code>{" "}
          once before adding your first registry item. The generated source stays in your project
          and is yours to customize.
        </p>
      )}
      {slug === "traceora" && (
        <p className="border-t border-border/40 py-4 text-xs text-muted-foreground">
          Development captures stay in a bounded local timeline. Request bodies and headers are not
          collected unless you explicitly enable them.
        </p>
      )}
    </section>
  );
}
