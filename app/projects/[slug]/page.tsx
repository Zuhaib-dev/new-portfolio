import { articleSections } from "@/lib/article-sections";
import { getProjectBySlug, projects } from "@/lib/projects-data";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}
import Link from "next/link";
import ProjectPreview from "@/components/project-preview";
import ArticleOutline from "@/components/article-outline";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { FaGithub, FaNpm } from "react-icons/fa6";
import type { Metadata } from "next";
import sanitizeHtml from "sanitize-html";
import { ProjectQuickstart } from "@/components/project-quickstart";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — Case Study | Zuhaib Rashid`,
    description: project.description,
    openGraph: {
      title: `${project.title} — Project Case Study`,
      description: project.description,
      images: [{ url: project.image }],
      type: "article",
    },
    alternates: { canonical: `https://www.zuhaibrashid.com/projects/${project.slug}` },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Project Case Study`,
      description: project.description,
      images: [project.image],
    },
  };
}

export default async function ProjectCaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { content, items } = articleSections(project.content, !!project.quickstart);
  return (
    <div className="archive reading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            description: project.description,
            url: `https://www.zuhaibrashid.com/projects/${project.slug}`,
            image: `https://www.zuhaibrashid.com${project.image}`,
            author: {
              "@type": "Person",
              name: "Zuhaib Rashid",
              url: "https://www.zuhaibrashid.com",
            },
            keywords: project.tags.join(", "),
            sameAs: [project.demoUrl, project.githubUrl, project.npmUrl].filter(Boolean),
          }),
        }}
      />
      <header className="mb-10 reading-head">
        <div className="reading-meta">
          <Link href="/projects">
            <ArrowLeft size={15} /> Projects
          </Link>
        </div>
        <h1>{project.title}</h1>
        <p className="leading-relaxed text-muted-foreground">{project.description}</p>
        {(project.weeklyDownloads || project.label) && (
          <p className="mt-3 text-sm text-[var(--lake)]">
            {project.weeklyDownloads || project.label}
          </p>
        )}
        <div data-project={slug} className="my-5 flex flex-wrap gap-2">
          {project.githubUrl && (
            <a
              data-destination="GitHub"
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/20 px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
            >
              <FaGithub className="h-4 w-4" />
              Code
            </a>
          )}
          {project.demoUrl && (
            <a
              data-destination="Live demo"
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-foreground text-background px-3 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="h-4 w-4" />
              Live demo
            </a>
          )}
          {project.npmUrl && (
            <a
              data-destination="npm"
              href={project.npmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/20 px-3 py-2.5 text-sm font-medium hover:bg-muted/60 transition-colors"
            >
              <FaNpm className="size-5" /> npm
            </a>
          )}
        </div>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full border border-border/60 text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <ProjectPreview slug={project.slug} image={project.image} title={project.title} priority />
      </header>

      {project.quickstart && (
        <Link className="directory-link mb-6" href={slug === "traceora" ? "/lab" : "/playground"}>
          {slug === "traceora" ? "Trace a checkout in the lab" : "Open the design playground"}
          <ArrowRight size={16} />
        </Link>
      )}
      <ArticleOutline items={items} />

      {/* Case Study Content */}
      <article className="prose dark:prose-invert max-w-none prose-h2:font-semibold prose-h2:tracking-tight prose-a:text-[var(--lake)]">
        <div
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(content, {
              allowedTags: [
                ...sanitizeHtml.defaults.allowedTags,
                "pre",
                "code",
                "span",
                "figure",
                "figcaption",
                "h1",
                "h2",
                "h3",
                "h4",
                "h5",
                "h6",
                "details",
                "summary",
                "mark",
                "kbd",
                "abbr",
              ],
              allowedAttributes: {
                ...sanitizeHtml.defaults.allowedAttributes,
                "*": ["class", "id", "data-*", "aria-*", "style"],
                a: ["href", "name", "target", "rel"],
                img: ["src", "srcset", "alt", "title", "width", "height", "loading"],
                pre: ["class", "data-language"],
                code: ["class", "data-language"],
              },
              allowedSchemes: ["https", "http", "mailto"],
            }),
          }}
        />
      </article>
      <ProjectQuickstart slug={project.slug} quickstart={project.quickstart} />
    </div>
  );
}
