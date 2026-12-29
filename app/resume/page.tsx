import { Download, ArrowUpRight, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Résumé — Zuhaib Rashid",
  description:
    "View and download Zuhaib Rashid’s résumé, including frontend engineering experience, projects, skills and education.",
  alternates: { canonical: "https://www.zuhaibrashid.com/resume" },
};

const pdf = "/Zuhaib-Rashid-Resume.pdf";

export default function ResumePage() {
  return (
    <article className="resume-sheet">
      <header>
        <div>
          <p>Résumé &nbsp; / &nbsp; July 2026</p>
          <h1>Zuhaib Rashid</h1>
          <p>Frontend Developer · React &amp; Next.js</p>
        </div>
        <div className="resume-actions">
          <a href={pdf} download="Zuhaib-Rashid-Resume.pdf">
            <Download size={16} />
            Download PDF
          </a>
          <a href={pdf} target="_blank" rel="noopener noreferrer">
            Open in new tab <ArrowUpRight size={16} />
          </a>
          <small>One page · 157 KB</small>
        </div>
      </header>
      <address>
        <a href="mailto:zuhaibrashid01@gmail.com">
          <Mail size={15} />
          zuhaibrashid01@gmail.com
        </a>
        <a href="tel:+916006414088">
          <Phone size={15} />
          +91 60064 14088
        </a>
        <a href="https://github.com/Zuhaib-dev">
          GitHub <ArrowUpRight size={14} />
        </a>
        <a href="https://linkedin.com/in/zuhaib-rashid-661345318">
          LinkedIn <ArrowUpRight size={14} />
        </a>
      </address>
      <section>
        <h2>Profile</h2>
        <p>
          I build accessible web applications with React, Next.js and TypeScript. I work on design
          systems, API integrations and frontend performance, from the first render to how quickly a
          form responds.
        </p>
      </section>
      <section>
        <h2>Experience</h2>
        <div>
          <h3>
            Frontend Intern · Interpe <span>Nov to Dec 2025</span>
          </h3>
          <p>Jaipur, India · Remote</p>
          <ul>
            <li>
              Built 12+ responsive components for a loan management platform using React, Next.js,
              Tailwind and shadcn/ui. Reduced duplicate CSS by 35%.
            </li>
            <li>
              Added loading states and optimistic updates to API workflows. Retry errors fell by
              18%.
            </li>
            <li>
              Improved the Lighthouse performance score from 67 to 92 by optimizing images,
              preloading and splitting code by route.
            </li>
          </ul>
          <h3>
            Freelance Frontend Developer <span>2024 to 2025</span>
          </h3>
          <p>Remote · Small businesses and creators</p>
          <ul>
            <li>
              Delivered two React and Next.js websites, from requirements through deployment. Bounce
              rates dropped by 15% to 22%.
            </li>
            <li>
              Raised accessibility scores from 85 to 100 with reusable components and WCAG
              practices.
            </li>
            <li>Set up deployments on Vercel and Netlify, reducing build times by 40%.</li>
          </ul>
        </div>
      </section>
      <section>
        <h2>Selected projects</h2>
        <div>
          <h3>
            <Link href="/projects/rydexx">
              Rydexx <ArrowUpRight size={15} />
            </Link>
            <span>Jan 2026 to present</span>
          </h3>
          <p>
            Built a vehicle booking app with live Mapbox tracking, passkey sign-in and driver
            matching. Traced requests across services with OpenTelemetry.
          </p>
          <h3>
            <Link href="/projects/resumind">
              AI Resumind <ArrowUpRight size={15} />
            </Link>
            <span>Jun to Oct 2025</span>
          </h3>
          <p>
            Built résumé analysis and rewriting tools for 200+ users. Streaming responses cut time
            to first byte by 35%.
          </p>
        </div>
      </section>
      <section>
        <h2>Skills</h2>
        <div>
          <p>
            JavaScript, TypeScript, React, Next.js, HTML, CSS, Tailwind, shadcn/ui, Redux, Context,
            Zustand, REST APIs, SSR and ISR.
          </p>
          <p>
            Jest, React Testing Library, Figma, Git, GitHub, Vercel, Netlify, Postman, ESLint,
            Prettier and performance profiling.
          </p>
        </div>
      </section>
      <section>
        <h2>Education</h2>
        <div>
          <h3>
            Cluster University of Srinagar <span>2026 to present</span>
          </h3>
          <p>Bachelor of Computer Applications</p>
          <h3>
            Sheryians Coding School <span>Jan to Sep 2025</span>
          </h3>
          <p>Web development, data structures and generative AI</p>
        </div>
      </section>
    </article>
  );
}
