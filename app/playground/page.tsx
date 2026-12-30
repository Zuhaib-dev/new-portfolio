import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "next/link";
import { Playground } from "@/components/studio/playground";
import "../studio.css";

export const metadata = {
  title: "Design playground | Zuhaib Rashid",
  description: "Try Flourish UI components, tweak their motion and copy the React source.",
  alternates: { canonical: "https://www.zuhaibrashid.com/playground" },
};

export default async function Page() {
  const [ticket, botanical] = await Promise.all(
    ["ticket", "botanical"].map((name) =>
      readFile(join(process.cwd(), "components/studio/examples", name + ".tsx"), "utf8"),
    ),
  );
  return (
    <article className="archive studio">
      <header>
        <h1>
          Design playground<span>.</span>
        </h1>
        <p>
          Two experiments adapted from <Link href="/projects/flourish-ui">Flourish UI</Link>. Adjust
          the motion and take the React source with you.
        </p>
      </header>
      <Playground sources={{ ticket, botanical }} />
      <div className="studio-foot">
        <Link href="/lab">Try the checkout →</Link>
        <a href="https://flourish-ui.vercel.app/" target="_blank" rel="noreferrer">
          Flourish UI ↗
        </a>
      </div>
    </article>
  );
}
