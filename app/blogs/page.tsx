import { portfolioImage } from "@/lib/social-image";
import { blogs } from "@/lib/blogs";
import ArchiveHeading from "@/components/archive-heading";
import type { Metadata } from "next";
import BlogsClient from "./blogs-client";

export const metadata: Metadata = {
  title: "Blogs — Zuhaib Rashid",
  description:
    "Zuhaib Rashid’s notes on debugging, React, Next.js and the craft of building software.",
  alternates: {
    types: { "application/rss+xml": "/rss.xml" },
    canonical: "https://www.zuhaibrashid.com/blogs",
  },
  openGraph: {
    images: [portfolioImage],
    title: "Blogs — Zuhaib Rashid",
    description:
      "Zuhaib Rashid’s notes on debugging, React, Next.js and the craft of building software.",
    url: "https://www.zuhaibrashid.com/blogs",
    type: "website",
  },
};

export default function BlogsPage() {
  return (
    <div className="archive">
      <ArchiveHeading count={blogs.length} title="Blog">
        Notes on debugging, building for the web and finding my own way into software.
      </ArchiveHeading>
      <BlogsClient
        blogs={blogs.map(({ slug, title, description, date, readTime, tags, coverImage }) => ({
          slug,
          title,
          description,
          date,
          readTime,
          tags,
          coverImage,
        }))}
      />
    </div>
  );
}
