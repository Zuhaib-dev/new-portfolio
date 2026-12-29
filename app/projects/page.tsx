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
      <h1>Projects</h1>
      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
