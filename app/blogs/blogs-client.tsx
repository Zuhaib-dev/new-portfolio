"use client";

import { useState, useMemo } from "react";
import { blogs } from "@/lib/blogs";
import { BlogRow } from "@/components/featured-blogs";
import { Search, X } from "lucide-react";

export default function BlogsClient() {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Build tag counts from all blogs
  const tagCounts = useMemo(() => {
    const map: Record<string, number> = {};
    blogs.forEach((b) =>
      b.tags.forEach((t) => {
        map[t] = (map[t] || 0) + 1;
      }),
    );
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const filtered = useMemo(() => {
    let result = blogs;

    if (activeTag) {
      result = result.filter((b) => b.tags.includes(activeTag));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    return result;
  }, [activeTag, searchQuery]);

  return (
    <div className="archive">
      <h1>Blog</h1>
      {/* Search Input */}
      <div className="relative mb-10 max-w-2xl mx-auto">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            aria-label="Search articles, topics, or tags"
            className="block w-full pl-11 pr-10 py-3.5 border border-border/60 rounded-lg bg-muted/20 focus:bg-muted/40 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-colors placeholder:text-muted-foreground/60 shadow-sm"
            placeholder="Search articles, topics, or tags…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Popular Tags */}
      <div className="mb-8">
        <p className="text-sm font-semibold mb-3">Popular Tags</p>
        <div className="flex flex-wrap gap-2">
          {tagCounts.map(([tag, count]) => (
            <button
              key={tag}
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`text-xs rounded-full border px-3 py-1 transition-colors ${
                activeTag === tag
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "border-border/60 text-muted-foreground hover:border-indigo-500 hover:text-foreground"
              }`}
            >
              {tag} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* Latest Posts count */}
      <div className="flex items-center gap-2 mb-5">
        <h2 className="text-lg font-bold">{activeTag ? `#${activeTag}` : "Latest Posts"}</h2>
        <span className="text-xs text-muted-foreground border border-border/50 rounded-full px-2 py-0.5">
          {filtered.length} {filtered.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {filtered.map((blog) => (
        <BlogRow key={blog.slug} blog={blog} />
      ))}
      {filtered.length === 0 && (
        <div className="text-center py-20 bg-muted/10 rounded-lg border border-border/50 border-dashed mt-8">
          <p className="text-muted-foreground text-sm">
            No posts found for <strong>{searchQuery ? `"${searchQuery}"` : `#${activeTag}`}</strong>
            .
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveTag(null);
            }}
            className="mt-4 text-xs font-medium text-indigo-500 hover:text-indigo-400 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
