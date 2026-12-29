import { ChevronDown, GraduationCap, Braces, School } from "lucide-react";

const marks = [GraduationCap, Braces, School];

const education = [
  {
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
    institution: "Govt. Higher Secondary School Zoohama",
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
      {education.map((item, i) => {
        const Icon = marks[i];
        return (
          <details key={item.institution} className="history">
            <summary>
              <span className="mark">
                <Icon size={20} strokeWidth={1.75} />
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
