"use client";

import { useState } from "react";
import { feedback } from "@/components/sound-provider";
import Link from "next/link";
import Image from "next/image";
import type { Blog } from "@/lib/blogs";
import PixelTrail from "@/components/pixel-trail";
import PostCard from "@/components/post-card";
import { ArrowUpRight, Search, ChevronDown, LayoutGrid, List, Rss } from "lucide-react";

type Post = Pick<
  Blog,
  "slug" | "title" | "description" | "date" | "readTime" | "tags" | "coverImage"
>;

export default function BlogsClient({ blogs }: { blogs: Post[] }) {
  const [grid, setGrid] = useState(false);
  const [tag, setTag] = useState("");
  const [query, setQuery] = useState("");
  const tags = Array.from(new Set(blogs.flatMap((post) => post.tags))).sort();
  const term = query.trim().toLowerCase();
  const latest = !grid && !tag && !term ? blogs[0] : undefined;
  const matches = blogs.filter(
    (post) =>
      post !== latest &&
      (!tag || post.tags.includes(tag)) &&
      [post.title, post.description, ...post.tags].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );
  const year = (post: Post) => post.date.slice(-4);
  const years = Array.from(new Set(matches.map(year)));

  return (
    <>
      <div className="archive-options">
        <a href="/rss.xml" aria-label="Subscribe via RSS">
          <Rss size={14} />
          RSS feed
        </a>
        <div role="group" aria-label="Post layout">
          <button
            aria-label="List view"
            aria-pressed={!grid}
            onClick={() => {
              setGrid(false);
              feedback("select");
            }}
          >
            <List size={16} />
          </button>
          <button
            aria-label="Grid view"
            aria-pressed={grid}
            onClick={() => {
              setGrid(true);
              feedback("select");
            }}
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
      <div className="post-filters">
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="Search posts"
            value={query}
            placeholder="Search posts…"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          <select
            value={tag}
            aria-label="Filter by topic"
            onChange={(e) => {
              feedback("select");
              setTag(e.target.value);
            }}
          >
            <option value="">All topics</option>
            {tags.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      {latest ? (
        <Link className="latest-post" href={"/blogs/" + latest.slug}>
          <Image
            src={latest.coverImage}
            width={1200}
            height={630}
            alt=""
            priority
            sizes="(max-width:560px) 95vw, 228px"
          />
          <div>
            <small>
              Latest · {latest.date} · {latest.readTime}
            </small>
            <h2>
              {latest.title} <ArrowUpRight size={18} />
            </h2>
            <p>{latest.description}</p>
          </div>
          <PixelTrail />
        </Link>
      ) : (
        (tag || term) && (
          <div className="filter-count">
            <span role="status">
              {matches.length
                ? matches.length + (matches.length === 1 ? " post" : " posts")
                : "No posts found"}
            </span>
            <button
              onClick={() => {
                setQuery("");
                setTag("");
              }}
            >
              Clear filters
            </button>
          </div>
        )
      )}
      {years.map((value) => (
        <section key={value} className="post-year">
          <h2>{value}</h2>
          {grid ? (
            <div className="post-grid">
              {matches
                .filter((post) => year(post) === value)
                .map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
            </div>
          ) : (
            matches
              .filter((post) => year(post) === value)
              .map((post) => (
                <Link key={post.slug} href={"/blogs/" + post.slug} prefetch={false}>
                  <span>
                    {post.date.split(" ")[0].slice(0, 3)} {post.date.split(" ")[1].replace(",", "")}
                  </span>
                  <div>
                    <h3>{post.title}</h3>
                    <p>{post.description}</p>
                  </div>
                  <span>{post.readTime}</span>
                </Link>
              ))
          )}
        </section>
      ))}
    </>
  );
}
