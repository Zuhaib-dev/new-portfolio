import { ReadingTools } from "@/components/reading-tools";
import PostCard from "@/components/post-card";
import { articleSections } from "@/lib/article-sections";
import { getBlogBySlug, blogs } from "@/lib/blogs";
import { highlightBlogContent } from "@/lib/highlight";
import { notFound } from "next/navigation";
import Link from "next/link";
import ArticleOutline from "@/components/article-outline";
import Image from "next/image";
import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import sanitizeHtml from "sanitize-html";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) return { title: "Blog Not Found" };
  return {
    title: `${blog.title} — Zuhaib Rashid`,
    description: blog.description,
    keywords: blog.tags,
    authors: [{ name: "Zuhaib Rashid", url: "https://www.zuhaibrashid.com" }],
    alternates: {
      canonical: `https://www.zuhaibrashid.com/blogs/${slug}`,
    },
    openGraph: {
      title: blog.title,
      description: blog.description,
      type: "article",
      url: `https://www.zuhaibrashid.com/blogs/${slug}`,
      images: [{ url: blog.coverImage, width: 1200, height: 630, alt: blog.title }],
      publishedTime: new Date(blog.date).toISOString(),
      authors: ["Zuhaib Rashid"],
      tags: blog.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.description,
      creator: "@xuhaibx9",
      images: [blog.coverImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) notFound();

  const nextPost = blogs[(blogs.indexOf(blog) + 1) % blogs.length];
  const { content, items } = articleSections(blog.content);
  const highlightedContent = await highlightBlogContent(content);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog!.title,
    description: blog!.description,
    image: `https://www.zuhaibrashid.com${blog!.coverImage}`,
    datePublished: new Date(blog!.date).toISOString(),
    dateModified: new Date(blog!.date).toISOString(),
    author: {
      "@type": "Person",
      name: "Zuhaib Rashid",
      url: "https://www.zuhaibrashid.com",
    },
    publisher: {
      "@type": "Person",
      name: "Zuhaib Rashid",
      url: "https://www.zuhaibrashid.com",
    },
    url: `https://www.zuhaibrashid.com/blogs/${slug}`,
    keywords: blog!.tags.join(", "),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.zuhaibrashid.com/blogs/${slug}`,
    },
  };

  return (
    <div className="archive reading blog-article">
      <div className="reading-progress" aria-hidden="true" />
      {/* Article JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {/* Cover image */}
      <header className="reading-head">
        <div className="reading-meta">
          <Link href="/blogs">
            <ArrowLeft size={15} /> Blog
          </Link>
          <span>{blog.date}</span>
          <Clock size={13} />
          {blog.readTime}
        </div>
        <h1>{blog.title}</h1>
        <p>{blog.description}</p>
        <div className="byline">
          <Link href="/about">
            <Image src="/profilePic.webp" width={32} height={32} alt="" /> Zuhaib Rashid
          </Link>
          <ReadingTools />
        </div>
        <Image
          className="article-cover"
          src={blog.coverImage}
          alt=""
          width={1200}
          height={630}
          priority
          unoptimized
        />
      </header>
      <ArticleOutline items={items} />
      {/* Article content */}
      <article
        className="
          prose prose-neutral dark:prose-invert max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-3
          prose-h3:text-base prose-h3:mt-6 prose-h3:mb-2
          prose-p:text-muted-foreground prose-p:leading-relaxed
          prose-li:text-muted-foreground
          prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5
          prose-code:rounded prose-code:text-sm prose-code:font-mono
          prose-code:before:content-none prose-code:after:content-none
          prose-pre:p-0 prose-pre:bg-transparent prose-pre:rounded-none
          prose-a:text-[var(--lake)] prose-a:no-underline hover:prose-a:underline
        "
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(highlightedContent, {
            allowedTags: [
              ...sanitizeHtml.defaults.allowedTags,
              ...(blog.inlineImages?.length ? ["img"] : []),
              "pre",
              "code",
              "span",
              "figure",
              "figcaption",
              "h1",
              "h2",
              "h3",
              "h4",
              "h5",
              "h6",
              "details",
              "summary",
              "mark",
              "kbd",
              "abbr",
            ],
            allowedAttributes: {
              ...sanitizeHtml.defaults.allowedAttributes,
              "*": ["class", "id", "data-*", "aria-*", "style"],
              a: ["href", "name", "target", "rel"],
              img: [
                { name: "src", values: blog.inlineImages ?? [] },
                "alt",
                "title",
                "width",
                "height",
                "loading",
              ],
              pre: ["class", "data-language", { name: "tabindex", values: ["0"] }],
              code: ["class", "data-language"],
            },
            allowedSchemes: ["https", "http", "mailto"],
          }),
        }}
      />

      {/* Shiki overrides */}
      <style>{`
        .code-block .shiki {
          margin: 0;
          padding: 1.25rem 1.5rem;
          background: #0d1117 !important;
          font-size: 0.875rem;
          line-height: 1.7;
          overflow-x: auto;
        }
        .code-block pre:focus-visible {
          outline: 2px solid #93c5fd;
          outline-offset: -3px;
        }
        .code-block .shiki code {
          background: transparent !important;
          padding: 0;
          border-radius: 0;
          font-size: inherit;
        }
      `}</style>

      <footer className="next-post">
        <p>{blog.tags.join(" · ")}</p>
        <div>
          <h2>Read next</h2>
          <Link href="/blogs">All posts</Link>
        </div>
        <PostCard post={nextPost} />
      </footer>
    </div>
  );
}
