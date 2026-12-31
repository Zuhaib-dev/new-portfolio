import {
  FaBootstrap,
  FaCss3,
  FaGitAlt,
  FaGithub,
  FaHtml5,
  FaJs,
  FaJava,
  FaReact,
  FaNodeJs,
} from "react-icons/fa";
import {
  SiMongodb,
  SiMysql,
  SiTypescript,
  SiRedux,
  SiExpress,
  SiPostman,
  SiAppwrite,
  SiSupabase,
  SiFramer,
  SiVite,
  SiPwa,
  SiShadcnui,
  SiZod,
  SiPrisma,
} from "react-icons/si";
import { RiNextjsFill, RiTailwindCssFill } from "react-icons/ri";
import { VscVscode } from "react-icons/vsc";
import { IoLogoFigma, IoLogoVercel } from "react-icons/io5";
import { TbAtom, TbChartBar } from "react-icons/tb";
import { Network } from "lucide-react";

const skillCategories = [
  {
    title: "Languages",
    skills: [
      { name: "JavaScript", icon: <FaJs className="text-yellow-400" /> },
      { name: "Java", icon: <FaJava className="text-red-500 dark:text-red-400 dark:stroke-[2%]" /> },
      { name: "TypeScript", icon: <SiTypescript className="text-blue-500" /> },
      { name: "HTML5", icon: <FaHtml5 className="text-orange-500" /> },
      { name: "CSS3", icon: <FaCss3 className="text-blue-400" /> },
    ],
  },
  {
    title: "Frontend",
    skills: [
      { name: "React.js", icon: <FaReact className="text-cyan-400" /> },
      {
        name: "Next.js",
        icon: <RiNextjsFill className="text-black dark:text-white" />,
      },
      {
        name: "Tailwind CSS",
        icon: <RiTailwindCssFill className="text-cyan-400" />,
      },
      { name: "Framer Motion", icon: <SiFramer className="text-pink-500" /> },
      { name: "Redux", icon: <SiRedux className="text-purple-500" /> },
      { name: "Zustand", icon: <TbAtom className="text-orange-400" /> },
      {
        name: "Shadcn/ui",
        icon: <SiShadcnui className="text-black dark:text-white" />,
      },
      { name: "Bootstrap", icon: <FaBootstrap className="text-purple-500" /> },
      { name: "Vite", icon: <SiVite className="text-violet-500" /> },
      { name: "Recharts", icon: <TbChartBar className="text-blue-400" /> },
      { name: "Zod", icon: <SiZod className="text-blue-600" /> },
      { name: "PWA", icon: <SiPwa className="text-indigo-500" /> },
    ],
  },
  {
    title: "Backend & Databases",
    skills: [
      { name: "Node.js", icon: <FaNodeJs className="text-green-500" /> },
      {
        name: "Express.js",
        icon: <SiExpress className="text-black dark:text-white" />,
      },
      { name: "MongoDB", icon: <SiMongodb className="text-green-500" /> },
      { name: "MySQL", icon: <SiMysql className="text-blue-500 dark:text-blue-400 dark:stroke-[2%]" /> },
      { name: "Appwrite", icon: <SiAppwrite className="text-pink-500" /> },
      { name: "Supabase", icon: <SiSupabase className="text-emerald-500" /> },
      { name: "Prisma", icon: <SiPrisma className="text-teal-400" /> },
    ],
  },
  {
    title: "Tools & Platforms",
    skills: [
      { name: "Git", icon: <FaGitAlt className="text-orange-500" /> },
      {
        name: "GitHub",
        icon: <FaGithub className="text-black dark:text-white" />,
      },
      { name: "VS Code", icon: <VscVscode className="text-blue-500" /> },
      { name: "Figma", icon: <IoLogoFigma className="text-purple-500" /> },
      {
        name: "Vercel",
        icon: <IoLogoVercel className="text-black dark:text-white" />,
      },
      { name: "Postman", icon: <SiPostman className="text-orange-500" /> },
      { name: "Axios", icon: <Network className="h-4 w-4 text-purple-400" /> },
    ],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="chapter">
      <h2>Skills</h2>
      {skillCategories.map(({ title, skills }) => (
        <div className="skill-group" key={title}>
          <h3>{title}</h3>
          <ul>
            {skills.map(({ icon, name }) => (
              <li key={name}>
                <span aria-hidden>{icon}</span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
