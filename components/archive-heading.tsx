import Image from "next/image";

export default function ArchiveHeading({
  title,
  count,
  children,
}: {
  title: "Projects" | "Blog";
  count: number;
  children: React.ReactNode;
}) {
  return (
    <header className="archive-heading">
      <div>
        <h1>
          {title}
          <span>.</span>
        </h1>
        <p>{children}</p>
      </div>
      <figure>
        <Image
          src={title === "Blog" ? "/journal.svg" : "/work.svg"}
          width={126}
          height={84}
          alt=""
          unoptimized
        />
        <figcaption>
          {count} {title === "Blog" ? "articles" : "projects"}
        </figcaption>
      </figure>
    </header>
  );
}
