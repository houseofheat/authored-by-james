import Image from "next/image";
import type { LinkedInPost, Settings } from "@/lib/content";
import { site } from "@/lib/site";
import { urlFor } from "@/sanity/image";
import { LinkedInIcon } from "./LinkedInIcon";

/** Turn any LinkedIn post link into its official embed URL, e.g. …-share-749…-nUmE → urn:li:share:749… */
export function linkedInEmbedUrl(url: string) {
  const m = url.match(/urn:li:(share|ugcPost|activity):(\d{10,})/i) || url.match(/[-_/](share|ugcPost|activity)[-:](\d{10,})/i);
  if (!m) return null;
  const kind = m[1].toLowerCase() === "ugcpost" ? "ugcPost" : m[1].toLowerCase();
  return `https://www.linkedin.com/embed/feed/update/urn:li:${kind}:${m[2]}`;
}

function EmbedCard({ p }: { p: LinkedInPost }) {
  const src = linkedInEmbedUrl(p.url);
  if (!src) return null;
  const img = urlFor(p.image)?.width(800).height(600).fit("crop").url();
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className="li-card li-embed" aria-label="Read this post on LinkedIn">
      <span className="li-embed-clip">
        <iframe src={src} title="LinkedIn post by James" loading="lazy" scrolling="no" tabIndex={-1} aria-hidden="true" />
        <span className="li-embed-fade" />
      </span>
      {img && (
        <span className="li-img li-embed-img">
          <Image src={img} alt={p.image?.alt || ""} fill sizes="(min-width: 768px) 380px, 300px" />
        </span>
      )}
      <span className="li-foot">Read the full post on LinkedIn ↗</span>
    </a>
  );
}

function PostCard({ p, name, headline, avatar }: { p: LinkedInPost; name: string; headline?: string; avatar?: string | null }) {
  if (!p.text?.trim()) return <EmbedCard p={p} />;
  const text = p.text.trim();
  const more = text.length > 260 || text.split("\n").length > 5;
  const img = urlFor(p.image)?.width(800).height(450).fit("crop").url();
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className="li-card" aria-label="Read this post on LinkedIn">
      <div className="li-head">
        {avatar ? <Image src={avatar} alt="" width={48} height={48} className="li-avatar" /> : <span className="li-avatar mono" aria-hidden="true">J</span>}
        <div className="li-who">
          <strong>{name}</strong>
          {headline && <span>{headline}</span>}
        </div>
        <span className="li-mark"><LinkedInIcon size={18} /></span>
      </div>
      <p className="li-text">{text}</p>
      {more && <span className="li-more">…see more</span>}
      {img && (
        <div className="li-img">
          <Image src={img} alt={p.image?.alt || ""} fill sizes="(min-width: 768px) 380px, 300px" />
        </div>
      )}
      <span className="li-foot">View on LinkedIn ↗</span>
    </a>
  );
}

export function LinkedInSection({ posts, settings }: { posts: LinkedInPost[]; settings: Settings }) {
  if (!posts.length && !site.linkedinUrl) return null;
  const name = settings.fullName || "James Martin";
  const avatar = urlFor(settings.portrait)?.width(96).height(96).fit("crop").url();
  return (
    <section className="section container" aria-labelledby="li-h">
      <div className="section-head">
        <h2 id="li-h" className="h2">
          Trending on <span className="accent">LinkedIn</span>
        </h2>
        {site.linkedinUrl && (
          <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
            See all →
          </a>
        )}
      </div>
      {posts.length > 0 && (
        <div className="rail">
          {posts.map((p) => (
            <PostCard key={p.url + p.postedAt} p={p} name={name} headline={settings.headline} avatar={avatar} />
          ))}
        </div>
      )}
      {site.linkedinUrl && (
        <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline li-follow">
          <LinkedInIcon size={18} /> Follow James on LinkedIn
        </a>
      )}
    </section>
  );
}
