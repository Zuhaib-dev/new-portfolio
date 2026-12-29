import { Download, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import DailyQuote from "@/components/daily-quote";

export const metadata: Metadata = {
  title: "Resume — Zuhaib Rashid",
  description:
    "View and download the professional resume of Zuhaib Rashid — Full Stack Developer specializing in React, Next.js, TypeScript & Node.js.",
  openGraph: {
    title: "Resume — Zuhaib Rashid",
    description:
      "View and download the professional resume of Zuhaib Rashid — Full Stack Developer.",
  },
};

export default function ResumePage() {
  return (
    <div className="archive">
      <h1>Résumé</h1>
      <p className="mb-6 text-sm text-muted-foreground">Updated July 2026</p>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 mb-8">
        <a
          href="/July_2026.pdf"
          download
          className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </a>
        <a
          href="https://drive.google.com/file/d/1RXiGS81ctoWhbmNqlvWfWHm86BFbytYR/view?usp=sharing"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-muted/20 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          Open in New Tab
        </a>
      </div>

      {/* Embedded PDF via Google Drive */}
      {/* data-lenis-prevent stops the smooth scroll library from hijacking scroll inside the PDF */}
      <div
        className="rounded-2xl border border-border/50 bg-muted/10 overflow-hidden shadow-sm"
        data-lenis-prevent
      >
        <iframe
          src="https://drive.google.com/file/d/1RXiGS81ctoWhbmNqlvWfWHm86BFbytYR/preview"
          className="w-full min-h-[80vh] md:min-h-[90vh]"
          title="Zuhaib Rashid — Resume"
          style={{ border: "none" }}
          allow="autoplay"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>

      {/* Mobile fallback note */}
      <p className="mt-4 text-xs text-muted-foreground text-center">
        If the PDF doesn&apos;t display on your device, use the download or open buttons above.
      </p>

      <div className="mt-10">
        <DailyQuote />
      </div>
    </div>
  );
}
