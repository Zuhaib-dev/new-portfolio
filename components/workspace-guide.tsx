import Link from "next/link";
import { ArrowRight } from "lucide-react";

type GuideProps = {
  title: string;
  intro: string;
  settings: { name: string; value: string }[];
  tools: { name: string; description: string }[];
  toolsLabel: string;
};

export function WorkspaceGuide({ title, intro, settings, tools, toolsLabel }: GuideProps) {
  return (
    <article className="archive journal">
      <h1>{title}</h1>
      <p>{intro}</p>
      <dl className="settings-list">
        {settings.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h2>{toolsLabel}</h2>
      <ul className="tool-notes">
        {tools.map(({ name, description }) => (
          <li key={name}>
            <strong>{name}</strong> <span>{description}</span>
          </li>
        ))}
      </ul>
      <Link className="directory-link" href="/#development">
        More tools <ArrowRight size={15} />
      </Link>
    </article>
  );
}
