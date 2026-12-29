import ArchiveHeading from "@/components/archive-heading";
import type { Metadata } from "next";
import { projects } from "@/lib/projects-data";
import { ProjectCard } from "@/components/projects";

export const metadata: Metadata = {
  title: "All Projects | Zuhaib",
  description:
    "Browse all projects built by Zuhaib — from AI SaaS to healthcare dashboards, weather apps, and more.",
  alternates: { canonical: "https://www.zuhaibrashid.com/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="archive">
      <ArchiveHeading title="Projects" count={projects.length}>
        The apps, libraries and developer tools I’ve built. Open a project for the source, demo and
        build notes.
      </ArchiveHeading>
      <div className="project-list">
        {projects.map((project, i) => (
          <ProjectCard archive priority={i === 0} key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
