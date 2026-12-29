import { ChevronDown } from "lucide-react";
import Image from "next/image";

const education = [
  {
    logo: "/education/university.webp",
    institution: "Cluster University of Srinagar",
    degree: "Bachelor of Computer Applications (BCA)",
    period: "2026 – Present",
    location: "Srinagar, J&K",
    status: "1st Semester",
    highlights: [
      "Currently in my 1st semester, building a strong academic foundation in computer science.",
      "Learning core computer science concepts, algorithms, and software engineering principles.",
      "Actively applying theoretical knowledge to real-world full-stack web development projects.",
    ],
  },
  {
    logo: "/education/sheryians.webp",
    institution: "Sheryians Coding School",
    degree: "Full Stack Web Development Bootcamp",
    period: "Mar 2025 – Sep 2025",
    location: "Online",
    status: "Completed",
    highlights: [
      "Intensive full-stack bootcamp covering React, Next.js, Node.js, and modern web tooling.",
      "Built and shipped multiple real-world projects with a focus on performance and clean architecture.",
      "Gained hands-on experience with TypeScript, Tailwind CSS, and REST API integration.",
    ],
  },
  {
    logo: "/education/jkbose.webp",
    institution: "JKBOSE",
    degree: "Higher Secondary Certificate — Medical Stream",
    period: "Apr 2023 – Jun 2025",
    location: "Zoohama, J&K",
    status: "Completed",
    highlights: [
      "Graduated with 88.1% — among the top performers in the batch.",
      "Developed strong analytical and problem-solving skills through the science curriculum.",
      "Pursued self-taught programming alongside academics, building the foundation for a tech career.",
    ],
  },
];

export default function Education() {
  return (
    <section id="education" className="chapter">
      <h2>Education</h2>
      {education.map((item) => {
        return (
          <details key={item.institution} className="history">
            <summary>
              <span className="mark">
                <Image src={item.logo} width={36} height={36} alt="" unoptimized />
              </span>
              <span>
                <strong>{item.institution}</strong>
                <span>{item.degree}</span>
              </span>
              <span className="period">{item.period}</span>
              <ChevronDown size={15} />
            </summary>
            <div>
              <p>
                {item.location} · {item.status}
              </p>
              <ul>
                {item.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </details>
        );
      })}
    </section>
  );
}
