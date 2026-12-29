import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="archive journal">
      <div className="landscape mb-8" aria-hidden>
        <div className="lake-scene" />
      </div>
      <h1>404. Page not found.</h1>
      <p>This address may have changed. Try one of these pages.</p>
      <nav aria-label="Site navigation">
        {[
          ["Home", "/"],
          ["About", "/about"],
          ["Projects", "/projects"],
          ["Blog", "/blogs"],
          ["Résumé", "/resume"],
          ["Developer portal", "/developers"],
          ["llms.txt", "/llms.txt"],
        ].map(([label, href]) => (
          <Link key={href} className="directory-link" href={href}>
            <strong>{label}</strong>
            <ArrowRight size={15} />
          </Link>
        ))}
      </nav>
    </div>
  );
}
