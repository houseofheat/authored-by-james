import Image from "next/image";
import Link from "next/link";
import { formatDate, type CaseStudy, type Post } from "@/lib/content";
import { urlFor } from "@/sanity/image";

export function WorkCard({ w }: { w: CaseStudy }) {
  const img = urlFor(w.cover)?.width(800).height(450).fit("crop").url();
  const meta = [w.industry, w.client].filter(Boolean).join(" · ");
  return (
    <Link href={`/work/${w.slug}`} className="card">
      <div className="card-media">{img && <Image src={img} alt={w.cover?.alt || ""} fill sizes="(min-width: 768px) 400px, 290px" />}</div>
      <div className="card-body">
        {meta && <p className="meta">{meta}</p>}
        <h3>{w.title}</h3>
        {w.summary && <p>{w.summary}</p>}
      </div>
    </Link>
  );
}

export function PostRow({ p }: { p: Post }) {
  return (
    <Link href={`/blog/${p.slug}`} className="post-row">
      <span className="t">{p.title}</span>
      <span className="m">
        {formatDate(p.publishedAt)}
        {p.readingMinutes ? ` · ${p.readingMinutes} min read` : ""}
      </span>
    </Link>
  );
}
