import { blogs } from "@/lib/blogs";

export const dynamic = "force-static";
const site = "https://www.zuhaibrashid.com";
const escapeXml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function GET() {
  const items = blogs
    .map((blog) => {
      const link = site + "/blogs/" + blog.slug;
      return `<item>
     <title>${escapeXml(blog.title)}</title>
     <description>${escapeXml(blog.description)}</description>
     <link>${link}</link><guid>${link}</guid>
     <pubDate>${new Date(blog.date + " 00:00 UTC").toUTCString()}</pubDate>
   </item>`;
    })
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
 <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
 <title>Zuhaib Rashid — Blog</title>
 <description>Notes on software, debugging and design.</description>
 <link>${site}/blogs</link>
 <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>
 ${items}
 </channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
