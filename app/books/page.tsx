import { portfolioImage } from "@/lib/social-image";
import { Collection } from "@/components/collection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Books — Zuhaib Rashid",
  description:
    "Books that have shaped my thinking, influenced my work, and fueled my curiosity as a developer.",
  keywords: ["Books", "Reading List", "Developer Books", "Self Improvement", "Programming Books"],
  alternates: {
    canonical: "https://www.zuhaibrashid.com/books",
  },
  openGraph: {
    images: [portfolioImage],
    title: "Books — Zuhaib Rashid",
    description:
      "Books that have shaped my thinking, influenced my work, and fueled my curiosity as a developer.",
    url: "https://www.zuhaibrashid.com/books",
    type: "website",
  },
};

const books = [
  {
    title: "The Pragmatic Programmer",
    author: "David Thomas & Andrew Hunt",
    genre: "Software Engineering",
    status: "Read",
    rating: 5,
    note: "A must-read for every developer. Changed how I think about writing clean, maintainable code.",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    genre: "Software Engineering",
    status: "Read",
    rating: 5,
    note: "Taught me that code is read far more than it is written. Every line matters.",
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Self-Improvement",
    status: "Read",
    rating: 5,
    note: "Small changes compound into remarkable results. Applied this to my learning and coding habits.",
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    genre: "Productivity",
    status: "Read",
    rating: 4,
    note: "Convinced me to protect focused time blocks for building real things without distraction.",
  },
  {
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    genre: "JavaScript",
    status: "Reading",
    rating: 4,
    note: "Goes deep into the JavaScript engine. Cleared up so many misconceptions I had about the language.",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    genre: "Finance",
    status: "Read",
    rating: 5,
    note: "Money is more about behavior than knowledge. A short, powerful read.",
  },
];

export default function BooksPage() {
  return <Collection title="Books" entries={books} />;
}
