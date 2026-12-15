import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Newsletter } from "@/components/Newsletter";
import { PortableBody } from "@/components/PortableBody";
import { formatDate, getPost, getPosts, getSettings } from "@/lib/content";
import { site } from "@/lib/site";
import { urlFor } from "@/sanity/image";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const og = urlFor(p.cover)?.width(1200).height(630).fit("crop").url();
  return {
    title: p.title,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", publishedTime: p.publishedAt, ...(og ? { images: [og] } : {}) },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const [p, settings] = await Promise.all([getPost((await params).slug), getSettings()]);
  if (!p) notFound();
  const cover = urlFor(p.cover)?.width(1600).height(900).fit("crop").url();
  const avatar = urlFor(settings.portrait)?.width(160).height(160).fit("crop").url();
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, datePublished: p.publishedAt, author: { "@type": "Person", name: "James" }, url: `${site.url}/blog/${p.slug}` };

  return (
    <article className="container section-last">
      <header className="page-head" style={{ maxWidth: 860 }}>
        <p className="eyebrow">
          <Link href="/blog" style={{ color: "inherit" }}>Journal</Link> · {formatDate(p.publishedAt)}
          {p.readingMinutes ? ` · ${p.readingMinutes} min read` : ""}
        </p>
        <h1>{p.title}</h1>
        {p.excerpt && <p className="lead">{p.excerpt}</p>}
      </header>
      {cover && <div className="cover"><Image src={cover} alt={p.cover?.alt || ""} width={1600} height={900} priority sizes="(min-width: 1240px) 1176px, 100vw" /></div>}
      <div style={{ marginTop: cover ? 0 : 24 }}>
        <PortableBody value={p.body} />
      </div>
      <div className="author">
        {avatar && <Image src={avatar} alt="James" width={56} height={56} />}
        <div>
          <strong>Written by James</strong>
          <div style={{ color: "var(--muted)", fontSize: 15 }}>Ghostwriter for founders, leaders and their companies. <Link href="/contact">Work with me →</Link></div>
        </div>
      </div>
      <div style={{ maxWidth: 680 }}><Newsletter where="post" /></div>
      <CtaBand where="post" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
