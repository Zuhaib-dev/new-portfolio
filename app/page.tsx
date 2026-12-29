import Hero from "@/components/hero";
import Experience from "@/components/experience";
import Education from "@/components/education";
import Skills from "@/components/skills";
import Projects from "@/components/projects";
import GithubStats from "@/components/github-stats";
import FeaturedBlogs from "@/components/featured-blogs";
import DailyQuote from "@/components/daily-quote";
import Contact from "@/components/contact";
import PersonalLife from "@/components/personal-life";
import Development from "@/components/development";
import { SectionIndex } from "@/components/header";

export default function Home() {
  return (
    <div className="portfolio">
      <SectionIndex />
      <Hero />
      <GithubStats />
      <Experience />
      <Projects />
      <Skills />
      <FeaturedBlogs />
      <Education />
      <section className="chapter" id="more">
        <h2>Elsewhere</h2>
        <Development />
        <PersonalLife />
      </section>
      <Contact />
      <DailyQuote />
    </div>
  );
}
