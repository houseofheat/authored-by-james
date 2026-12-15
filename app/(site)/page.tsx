import Image from "next/image";
import Link from "next/link";
import { BriefForm } from "@/components/BriefForm";
import { PostRow, WorkCard } from "@/components/Cards";
import { LinkedInSection } from "@/components/LinkedInSection";
import { Newsletter } from "@/components/Newsletter";
import { Portrait } from "@/components/Portrait";
import { TeardownForm } from "@/components/TeardownForm";
import { getLinkedInPosts, getPosts, getSettings, getWork } from "@/lib/content";
import { sanityEnabled } from "@/sanity/env";
import { urlFor } from "@/sanity/image";

export const revalidate = 3600;

export default async function Home() {
  const [settings, work, posts, liPosts] = await Promise.all([getSettings(), getWork({ featuredOnly: true, limit: 3 }), getPosts(3), getLinkedInPosts(3)]);
  const logos = (settings.clientLogos || []).map((l) => ({ alt: l.alt, src: urlFor(l)?.height(80).url() })).filter((l) => l.src);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Ghostwriting · LinkedIn · Thought leadership</p>
            <h1 className="serif">
              Your voice,
              <br />
              <span className="accent">written with intent.</span>
            </h1>
            <p className="lead">
              I write LinkedIn posts, articles and executive content that sound like you on your best day — for founders, leaders and the companies behind them.
            </p>
            <div data-hide-float>
              <TeardownForm where="hero" />
            </div>
          </div>
          <div className="hero-portrait">
            <Portrait settings={settings} />
          </div>
        </div>
      </section>

      {(logos.length > 0 || !sanityEnabled) && (
        <section className="logos" aria-label="Clients">
          <div className="container logos-inner">
            <p className="eyebrow">Trusted by</p>
            {logos.length
              ? logos.map((l) => <Image key={l.src} src={l.src!} alt={l.alt} width={160} height={40} style={{ width: "auto" }} />)
              : Array.from({ length: 5 }, (_, i) => <span key={i} className="ph">[Client logo]</span>)}
          </div>
        </section>
      )}

      <LinkedInSection posts={liPosts} settings={settings} />

      <section id="how" className="section container">
        <h2 className="h2">Two ways to work together</h2>
        <div className="ways">
          <Link href="/contact?for=individual" className="way metal-soft">
            <p className="eyebrow">For individuals</p>
            <h3>Founders, execs &amp; operators</h3>
            <p>Weekly posts in your voice, a profile rewrite, and a content plan built around what you actually want to be known for.</p>
            <span className="go">Start an individual brief →</span>
          </Link>
          <Link href="/contact?for=company" className="way dark">
            <p className="eyebrow">For companies</p>
            <h3>Leadership teams &amp; brands</h3>
            <p>Executive ghostwriting across your leadership team, company page content and employee advocacy that stays on-message.</p>
            <span className="go">Start a company brief →</span>
          </Link>
        </div>
        <ol className="steps">
          <li><span className="num" aria-hidden="true">01</span><div><h3>A 30-minute voice call</h3><p>I listen for how you speak, what you believe and the stories only you can tell.</p></div></li>
          <li><span className="num" aria-hidden="true">02</span><div><h3>Drafts in your voice</h3><p>You review, comment and approve. Nothing goes live without your sign-off.</p></div></li>
          <li><span className="num" aria-hidden="true">03</span><div><h3>Publish &amp; refine</h3><p>We learn from what lands and sharpen the voice every month.</p></div></li>
        </ol>
      </section>

      {work.length > 0 && (
        <section className="section container" aria-labelledby="work-h">
          <div className="section-head">
            <h2 id="work-h" className="h2">Past work</h2>
            <Link href="/work" className="link-arrow">See all →</Link>
          </div>
          <div className="rail">
            {work.map((w) => <WorkCard key={w.slug} w={w} />)}
          </div>
        </section>
      )}

      <section className="section container" aria-labelledby="journal-h">
        <div className="section-head">
          <h2 id="journal-h" className="h2">From the journal</h2>
          {posts.length > 0 && <Link href="/blog" className="link-arrow">All posts →</Link>}
        </div>
        {posts.map((p) => <PostRow key={p.slug} p={p} />)}
        <Newsletter where="home" />
      </section>

      <section id="contact" className="section section-last container">
        <div className="contact">
          <div>
            <h2 className="h2">
              Every brief is different. <span className="accent">So is every quote.</span>
            </h2>
            <p className="lead">Tell me a little about what you need and I’ll come back within one working day with a tailored proposal.</p>
          </div>
          <BriefForm where="home" />
        </div>
      </section>
    </>
  );
}
