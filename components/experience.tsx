import { ChevronDown, CodeXml, HeartPulse, Mountain } from "lucide-react";

const marks = [CodeXml, HeartPulse, Mountain];

const experiences = [
  {
    title: "Frontend Developer",
    type: "Internship · Remote",
    company: "Internpe",
    period: "Nov 2025 – Dec 2025",
    responsibilities: [
      "Built and shipped 12+ pixel-perfect, responsive UI components with React, Next.js, Tailwind, and shadcn/ui, improving UI consistency and reducing CSS duplication by 35%.",
      "Integrated RESTful APIs with loading states, skeletons, and optimistic UI, decreasing perceived wait time by 25% and reducing error retries by 18% across core user flows.",
      "Improved Core Web Vitals (CLS 0.11 → 0.03, LCP +28%) via image optimization, preloading, and route-level code splitting, raising Lighthouse Performance from 67 to 92.",
    ],
    skills: ["React.js", "TypeScript", "Redux", "Appwrite", "Tailwind"],
  },
  {
    title: "Frontend Developer",
    type: "Freelance · Remote",
    company: "Perfect Health Care",
    period: "Jun 2024 – Oct 2024",
    responsibilities: [
      "Developed a healthcare portal supporting 200+ bookings, user authentication, and real-time doctor scheduling (React.js, TypeScript, Zustand).",
      "Engineered reusable UI components, dynamic form validation, and API integrations with Appwrite and Twilio for secure notifications.",
      "Led automated testing (Jest, Cypress) and CI/CD configuration for reliable and maintainable delivery.",
    ],
    skills: ["React.js", "TypeScript", "Zustand", "Appwrite", "Twilio", "Jest", "Cypress"],
  },
  {
    title: "Frontend Developer",
    type: "Freelance · Remote",
    company: "TravelwithTehseen",
    period: "Apr 2024 – Sep 2024",
    responsibilities: [
      "Built and maintained a responsive travel booking platform (React.js, Zustand, Tailwind CSS), serving 50+ daily visitor sessions.",
      "Implemented modular component architecture and complex state management for booking workflows.",
      "Enhanced user experience with animated SVG interfaces, boosting booking conversions by 20%.",
    ],
    skills: ["React.js", "Zustand", "Tailwind CSS"],
  },
];

export default function Experience() {
  return (
    <section id="experience" className="chapter">
      <h2>Experience</h2>
      {experiences.map((item, i) => {
        const Icon = marks[i];
        return (
          <details key={item.company} className="history">
            <summary>
              <span className="mark">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <span>
                <strong>{item.company}</strong>
                <span>{item.title}</span>
              </span>
              <span className="period">{item.period}</span>
              <ChevronDown size={15} />
            </summary>
            <div>
              <p>{item.type}</p>
              <ul>
                {item.responsibilities.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p>{item.skills.join(" · ")}</p>
            </div>
          </details>
        );
      })}
    </section>
  );
}
