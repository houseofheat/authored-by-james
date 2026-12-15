import Image from "next/image";
import { formatDate, type LinkedInPost, type Settings } from "@/lib/content";
import { site } from "@/lib/site";
import { urlFor } from "@/sanity/image";
import { LinkedInIcon } from "./LinkedInIcon";

const MAX = 320;

function excerpt(text: string) {
  const t = text.trim();
  if (t.length <= MAX) return { body: t, more: false };
  const cut = t.slice(0, MAX);
  return { body: cut.slice(0, Math.max(cut.lastIndexOf(" "), MAX - 40)).trimEnd() + "…", more: true };
}

function PostCard({ p, name, headline, avatar }: { p: LinkedInPost; name: string; headline?: string; avatar?: string | null }) {
  const { body, more } = excerpt(p.text);
  const img = urlFor(p.image)?.width(800).height(450).fit("crop").url();
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className="li-card" aria-label={`Read James’s LinkedIn post from ${formatDate(p.postedAt)} on LinkedIn`}>
      <div className="li-head">
        {avatar ? <Image src={avatar} alt="" width={48} height={48} className="li-avatar" /> : <span className="li-avatar mono" aria-hidden="true">J</span>}
        <div className="li-who">
          <strong>{name}</strong>
          {headline && <span>{headline}</span>}
          <span>{formatDate(p.postedAt)}</span>
        </div>
        <span className="li-mark"><LinkedInIcon size={18} /></span>
      </div>
      <p className="li-text">
        {body}
        {more && <span className="li-more"> see more</span>}
      </p>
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
          Latest on <span className="accent">LinkedIn</span>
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
