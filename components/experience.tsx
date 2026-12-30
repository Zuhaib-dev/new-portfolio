import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const experiences = [
  {
    company: "InternPe",
    logo: "internpe",
    type: "Internship",
    period: "Nov 2025 – Dec 2025",
    responsibilities: [
      "Built 12+ responsive components with React, Next.js and shadcn/ui, cutting duplicate CSS by 35%.",
      "Added loading states and optimistic updates to API requests. Perceived wait time fell by 25% and retries by 18%.",
      "Optimized images, preloaded key assets and split code by route. Lighthouse performance rose from 67 to 92, LCP improved by 28% and layout shift fell from 0.11 to 0.03.",
    ],
    skills: ["React", "TypeScript", "Redux", "Appwrite", "Tailwind CSS"],
  },
  {
    company: "Perfect Healthcare",
    logo: "perfect-healthcare",
    type: "Freelance",
    period: "Jun 2024 – Oct 2024",
    responsibilities: [
      "Built a patient portal that handled 200+ bookings, with sign-in and real-time doctor schedules.",
      "Connected appointment forms to Appwrite and Twilio for validation and notifications.",
      "Set up automated tests with Jest and Cypress and ran them as part of the deployment process.",
    ],
    skills: ["React", "TypeScript", "Zustand", "Appwrite", "Twilio", "Jest", "Cypress"],
  },
  {
    company: "Travel with Tehseen",
    logo: "travel-with-tehseen",
    type: "Freelance",
    period: "Apr 2024 – Sep 2024",
    responsibilities: [
      "Built and maintained a travel booking site with over 50 visitor sessions a day.",
      "Used Zustand to keep booking details in sync across steps and React components.",
      "Added SVG animations to the booking flow. Booking conversions rose by 20%.",
    ],
    skills: ["React", "Zustand", "Tailwind CSS"],
  },
];

export default function Experience() {
  return (
    <section id="experience" className="chapter">
      <div className="chapter-head">
        <h2>Experience</h2>
        <Link href="/resume" target="_blank" rel="noopener">
          Résumé <ArrowUpRight size={14} />
        </Link>
      </div>
      {experiences.map((item) => (
        <details key={item.company} className="position-row">
          <summary>
            <Image
              src={"/experience/" + item.logo + ".webp"}
              width={48}
              height={48}
              alt=""
              unoptimized
            />
            <span className="role-name">
              <strong>{item.company}</strong>
              <span>Frontend Developer</span>
            </span>
            <span className="role-meta">
              <span>{item.period}</span>
              <span>{item.type} · Remote</span>
            </span>
            <ChevronDown size={16} aria-hidden />
          </summary>
          <div className="role-details">
            <ul>
              {item.responsibilities.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p>{item.skills.join(" · ")}</p>
          </div>
        </details>
      ))}
    </section>
  );
}
