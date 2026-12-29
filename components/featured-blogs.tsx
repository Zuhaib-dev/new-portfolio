import { blogs } from "@/lib/blogs";
import Link from "next/link";
import { ArrowRight, Rss } from "lucide-react";
import PostCard from "./post-card";

export default function FeaturedBlogs() {
  return (
    <section id="blogs" className="chapter">
      <div className="chapter-head">
        <h2>Blog</h2>
        <a href="/rss.xml" aria-label="Subscribe via RSS">
          <Rss size={13} />
          RSS
        </a>
      </div>
      <div className="post-grid">
        {blogs.slice(0, 2).map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      <Link className="view-all" href="/blogs">
        View all posts <ArrowRight size={15} />
      </Link>
    </section>
  );
}
