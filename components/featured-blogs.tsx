import { blogs, type Blog } from "@/lib/blogs";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function BlogRow({
  blog,
}: {
  blog: Pick<Blog, "slug" | "coverImage" | "date" | "readTime" | "title">;
}) {
  return (
    <Link className="blog-row" href={"/blogs/" + blog.slug}>
      <Image src={blog.coverImage} width={120} height={67} alt="" />
      <div>
        <h3>{blog.title}</h3>
        <p>
          {blog.date} · {blog.readTime}
        </p>
      </div>
      <ArrowUpRight size={16} />
    </Link>
  );
}

export default function FeaturedBlogs() {
  return (
    <section id="blogs" className="chapter">
      <div className="chapter-head">
        <h2>Blog</h2>
        <Link href="/blogs">
          All posts <ArrowRight size={14} />
        </Link>
      </div>
      {blogs.slice(0, 4).map((blog) => (
        <BlogRow blog={blog} key={blog.slug} />
      ))}
    </section>
  );
}
