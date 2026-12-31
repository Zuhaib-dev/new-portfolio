import Link from "next/link";
import { Checkout } from "@/components/studio/checkout";
import "../studio.css";

export const metadata = {
  title: "Both sides of a click | Zuhaib Rashid",
  description:
    "Try a Dal Lake checkout and follow a real request from Flourish UI to SQLite with Traceora.",
  alternates: { canonical: "https://www.zuhaibrashid.com/lab" },
};
export default function LabPage() {
  return (
    <article className="archive studio">
      <link rel="preload" as="image" href="/dal-lake-compact.webp" fetchPriority="high" />
      <header>
        <h1>
          Both sides of a click<span>.</span>
        </h1>
        <p>
          Book a shikara on Dal Lake. Follow the request from{" "}
          <Link href="/projects/flourish-ui">Flourish UI</Link> to SQLite with{" "}
          <Link href="/projects/traceora">Traceora</Link>.
        </p>
      </header>
      <Checkout />
      <div className="studio-foot">
        <Link href="/blogs/why-i-built-traceora">Why I built Traceora</Link>
        <Link href="/playground">Customize the ticket →</Link>
      </div>
    </article>
  );
}
