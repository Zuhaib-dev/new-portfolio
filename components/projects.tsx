import { ArrowRight, ArrowUpRight, Globe, Layers } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import Link from "next/link";
import ProjectPreview from "./project-preview";
import PixelTrail from "./pixel-trail";
import { projects, type Project } from "@/lib/projects-data";
import {
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiAppwrite,
  SiFramer,
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiNodedotjs,
  SiVite,
  SiSupabase,
  SiResend,
  SiAxios,
  SiMongodb,
  SiCloudinary,
  SiExpress,
  SiSocketdotio,
  SiReactquery,
  SiNpm,
} from "react-icons/si";
import {
  TbBrandFramerMotion,
  TbChartBar,
  TbBrain,
  TbShieldLock,
  TbVideo,
  TbDatabase,
} from "react-icons/tb";

// Map tag names to react-icons components + colors
const techIconMap: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  "React.js": { icon: SiReact, color: "#61DAFB", label: "React" },
  React: { icon: SiReact, color: "#61DAFB", label: "React" },
  "React 19": { icon: SiReact, color: "#61DAFB", label: "React 19" },
  "Next.js": { icon: SiNextdotjs, color: "currentColor", label: "Next.js" },
  Nextjs: { icon: SiNextdotjs, color: "currentColor", label: "Next.js" },
  "Next.js 15": { icon: SiNextdotjs, color: "currentColor", label: "Next.js 15" },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#38BDF8", label: "Tailwind CSS" },
  Tailwind: { icon: SiTailwindcss, color: "#38BDF8", label: "Tailwind" },
  TypeScript: { icon: SiTypescript, color: "#3178C6", label: "TypeScript" },
  Typescript: { icon: SiTypescript, color: "#3178C6", label: "TypeScript" },
  Appwrite: { icon: SiAppwrite, color: "#FD366E", label: "Appwrite" },
  "Framer Motion": {
    icon: TbBrandFramerMotion,
    color: "#BB4FFF",
    label: "Framer Motion",
  },
  HTML: { icon: SiHtml5, color: "#E34F26", label: "HTML" },
  CSS: { icon: SiCss3, color: "#1572B6", label: "CSS" },
  JavaScript: { icon: SiJavascript, color: "#F7DF1E", label: "JavaScript" },
  Recharts: { icon: TbChartBar, color: "#22C55E", label: "Recharts" },
  "Node.js": { icon: SiNodedotjs, color: "#339933", label: "Node.js" },
  PWA: { icon: SiFramer, color: "#9333EA", label: "PWA" },
  Vite: { icon: SiVite, color: "#646CFF", label: "Vite" },
  Puter: { icon: TbBrain, color: "#F97316", label: "Puter" },
  Claude: { icon: TbBrain, color: "#D97706", label: "Claude AI" },
  Gemini: { icon: TbBrain, color: "#4285F4", label: "Gemini AI" },
  Supabase: { icon: SiSupabase, color: "#3ECF8E", label: "Supabase" },
  Resend: { icon: SiResend, color: "currentColor", label: "Resend" },
  Axios: { icon: SiAxios, color: "#5A29E4", label: "Axios" },
  Lenis: { icon: SiFramer, color: "#9333EA", label: "Lenis" },
  "Auth.js": { icon: TbShieldLock, color: "#8B5CF6", label: "Auth.js" },
  NextAuth: { icon: TbShieldLock, color: "#8B5CF6", label: "NextAuth" },
  ZegoCloud: { icon: TbVideo, color: "#1D9FFD", label: "ZegoCloud" },
  MongoDB: { icon: SiMongodb, color: "#47A248", label: "MongoDB" },
  Cloudinary: { icon: SiCloudinary, color: "#3448C5", label: "Cloudinary" },
  Zustand: { icon: TbDatabase, color: "#a8a29e", label: "Zustand" },
  "React Query": { icon: SiReactquery, color: "#FF4154", label: "React Query" },
  "Express.js": { icon: SiExpress, color: "currentColor", label: "Express.js" },
  "Socket.io": { icon: SiSocketdotio, color: "currentColor", label: "Socket.io" },
  WebGL: { icon: TbBrain, color: "#8B5CF6", label: "WebGL" },
  "UI Components": { icon: Layers, color: "#A78BFA", label: "UI Components" },
  OpenTelemetry: { icon: TbChartBar, color: "#F59E0B", label: "OpenTelemetry" },
  Playwright: { icon: TbVideo, color: "#2EAD33", label: "Playwright" },
};

export function ProjectCard({
  project,
  archive = false,
  priority = false,
}: {
  project: Project;
  archive?: boolean;
  priority?: boolean;
}) {
  const Heading = archive ? "h2" : "h3";
  const host = project.demoUrl && new URL(project.demoUrl).hostname;
  const links = [
    { label: "Live demo", href: project.demoUrl, Icon: Globe },
    { label: "GitHub", href: project.githubUrl, Icon: FaGithub },
    { label: "npm", href: project.npmUrl, Icon: SiNpm },
  ];
  return (
    <article className="project" data-project={project.slug}>
      <Link href={"/projects/" + project.slug}>
        <Heading>
          {project.title}
          <ArrowUpRight size={16} />
        </Heading>
        {archive && host && <span className="project-host">{host}</span>}
        <ProjectPreview
          slug={project.slug}
          image={project.image}
          priority={priority}
          sizes={archive ? "(max-width: 620px) 94vw, 460px" : "(max-width: 540px) 90vw, 288px"}
        />
      </Link>
      <p>{project.description}</p>
      {(project.weeklyDownloads || project.label) && (
        <small>{project.weeklyDownloads || project.label}</small>
      )}
      <ul aria-label="Tech stack">
        {project.tags.map((tag) => {
          const tech = techIconMap[tag];
          return tech ? (
            <li key={tag} title={tech.label}>
              <tech.icon
                aria-hidden
                style={{
                  color: tech.color,
                }}
              />
              <span className={archive ? undefined : "sr-only"}>{tech.label}</span>
            </li>
          ) : (
            <li key={tag}>{tag}</li>
          );
        })}
      </ul>
      <div className="project-links">
        {links.map(
          ({ href, label, Icon }) =>
            href && (
              <a key={label} data-destination={label} href={href} target="_blank" rel="noreferrer">
                <Icon size={14} aria-hidden />
                {label}
              </a>
            ),
        )}
        <PixelTrail />
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="chapter">
      <div className="chapter-head">
        <h2>Projects</h2>
        <Link href="/playground">
          Design playground <ArrowRight size={14} />
        </Link>
      </div>
      <div className="project-grid">
        {projects.slice(0, 2).map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
      <Link className="view-all" href="/projects">
        View all projects <ArrowRight size={15} />
      </Link>
    </section>
  );
}
