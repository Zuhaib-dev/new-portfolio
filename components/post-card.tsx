import type { Blog } from "@/lib/blogs";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

type Post = Pick<Blog, "slug" | "title" | "coverImage" | "date" | "readTime">;

export default function PostCard({ post }: { post: Post }) {
  return (
    <Link className="post-card" href={"/blogs/" + post.slug} prefetch={false}>
      <Image
        src={post.coverImage}
        width={1200}
        height={630}
        sizes="(max-width:560px) 94vw, 310px"
        alt=""
      />
      <div>
        <small>
          {post.date} · {post.readTime}
        </small>
        <h3>
          {post.title} <ArrowUpRight size={15} />
        </h3>
      </div>
    </Link>
  );
}
