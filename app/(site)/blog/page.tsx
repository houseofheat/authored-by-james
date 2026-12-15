import type { Metadata } from "next";
import { PostRow } from "@/components/Cards";
import { CtaBand } from "@/components/CtaBand";
import { Newsletter } from "@/components/Newsletter";
import { getPosts } from "@/lib/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on LinkedIn, ghostwriting and finding your voice in public.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="container section-last">
      <header className="page-head">
        <p className="eyebrow">Journal</p>
        <h1>Notes on writing <span className="accent">in public.</span></h1>
        <p className="lead">Short, practical pieces on LinkedIn, voice and thought leadership.</p>
      </header>
      <Newsletter where="blog" />
      <div style={{ marginTop: 24 }}>
        {posts.map((p) => <PostRow key={p.slug} p={p} />)}
        {!posts.length && <p className="lead">First posts coming soon.</p>}
      </div>
      <CtaBand where="blog" />
    </div>
  );
}
