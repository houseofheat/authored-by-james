import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableBody } from "@/components/PortableBody";
import { getCaseStudy, getWork } from "@/lib/content";
import { urlFor } from "@/sanity/image";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getWork()).map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const w = await getCaseStudy((await params).slug);
  if (!w) return {};
  return { title: w.title, description: w.summary, alternates: { canonical: `/work/${w.slug}` } };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const w = await getCaseStudy((await params).slug);
  if (!w) notFound();
  const cover = urlFor(w.cover)?.width(1600).height(900).fit("crop").url();
  const meta = [w.clientType === "company" ? "Company" : "Individual", w.industry, w.client].filter(Boolean).join(" · ");

  return (
    <article className="container section-last">
      <header className="page-head">
        <p className="eyebrow"><Link href="/work" style={{ color: "inherit" }}>Past work</Link> · {meta}</p>
        <h1>{w.title}</h1>
        {w.summary && <p className="lead" style={{ maxWidth: 680 }}>{w.summary}</p>}
      </header>
      {cover && (
        <div className="cover"><Image src={cover} alt={w.cover?.alt || ""} width={1600} height={900} priority sizes="(min-width: 1240px) 1176px, 100vw" /></div>
      )}
      <div style={{ marginTop: cover ? 0 : 24 }}>
        <PortableBody value={w.body} />
      </div>
      <section className="cta-band" data-hide-float>
        <h2>Want results like this?</h2>
        <p>Tell me about your goals and I’ll come back within one working day with a tailored proposal.</p>
        <Link href={`/contact?for=${w.clientType}`} className="btn btn-dark" style={{ background: "#fff", color: "var(--ink)" }}>Start a brief →</Link>
      </section>
    </article>
  );
}
