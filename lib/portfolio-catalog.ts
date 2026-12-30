import { projects } from "./projects-data";
import { blogs } from "./blogs";
import { email } from "./social-links";

const base = "https://zuhaib-dev.vercel.app";
const entries = projects.map(({ title, slug, description, tags, githubUrl, demoUrl, npmUrl }) => ({
  name: title,
  slug,
  description,
  tags,
  githubUrl,
  demoUrl,
  npmUrl,
  url: base + "/projects/" + slug,
}));
export const articles = blogs.map(({ title, slug, description, tags, date, readTime }) => ({
  title,
  slug,
  description,
  tags,
  date,
  readTime,
  url: base + "/blogs/" + slug,
}));

const groups: Record<string, string[]> = {
  ai: ["resumind", "roomify"],
  fullstack: ["healos", "rydexx", "resumind", "roomify", "carepulse", "friend-circle", "dealdrop"],
  tools: ["flourish-ui", "traceora", "repoviz"],
};
export function projectList(filter = "") {
  const key = filter
    .toLowerCase()
    .trim()
    .replace(/full[- ]stack/, "fullstack");
  if (!key || ["web", "all"].includes(key)) return entries;
  const group = Object.hasOwn(groups, key) ? groups[key] : null;
  return entries.filter((p) =>
    group
      ? group.includes(p.slug)
      : [p.name, p.slug, ...p.tags].some((label) => label.toLowerCase().includes(key)),
  );
}

const words = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+(?:\.[a-z]+)*/g) ?? [];
const stop = new Set(
  words(
    "a an the about what which who how tell me more i of on in and to do you your his is has have can for with does are show give did zuhaib rashid",
  ),
);
export function answerQuestion(query: string) {
  const terms = [...new Set(words(query).filter((term) => !stop.has(term)))];
  const wantsArticles = terms.some((t) => /^(blogs?|posts?|articles?|writing)$/.test(t));
  const wantsWork = terms.some((t) => /^(projects?|work|built|build|made)$/.test(t));
  const topics = terms.filter(
    (t) =>
      !/^(blogs?|posts?|articles?|writing|projects?|work|built|build|made|latest|recent|list|all)$/.test(
        t,
      ),
  );
  if (!wantsArticles && !wantsWork) {
    if (/\b(contact|email|hire|reach)\b/i.test(query))
      return "Email Zuhaib at " + email + " or visit " + base + "/contact";
    if (/\b(resume|cv)\b/i.test(query))
      return "Zuhaib Rashid’s résumé is available at " + base + "/resume";
  }
  const pages = [
    ...entries.map((p) => ({ title: p.name, ...p, kind: "project" })),
    ...articles.map((p) => ({ ...p, kind: "article" })),
  ];
  const matches = pages
    .filter((p) => (wantsArticles ? p.kind === "article" : !wantsWork || p.kind === "project"))
    .map((page) => {
      const title = words(page.title + " " + page.slug);
      const tags = words(page.tags.join(" "));
      const body = words(page.description);
      const score = topics.reduce(
        (n, t) => n + (title.includes(t) ? 6 : tags.includes(t) ? 3 : body.includes(t) ? 1 : 0),
        0,
      );
      return { page, score };
    })
    .filter(({ score }) => score > 0 || (!topics.length && (wantsWork || wantsArticles)))
    .sort((a, b) => b.score - a.score);
  if (matches.length) {
    return (
      matches
        .slice(0, 3)
        .map(({ page }) => page.title + " — " + page.description + "\n" + page.url)
        .join("\n\n") +
      (matches.length > 3 ? "\n\nMore at " + base + (wantsArticles ? "/blogs" : "/projects") : "")
    );
  }
  if (/\b(who|about|skills|stack|based|live|location|experience)\b/i.test(query))
    return (
      "Zuhaib Rashid is a full stack engineer in Srinagar, India. He builds web apps and open-source tools with React, Next.js and TypeScript. " +
      base +
      "/about"
    );
  return (
    "I couldn’t find a matching portfolio entry. Browse " +
    base +
    "/projects or " +
    base +
    "/blogs."
  );
}
