import type { PortableTextBlock } from "@portabletext/react";
import { sanityEnabled } from "@/sanity/env";
import { sanityFetch } from "@/sanity/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SanityImage = { asset?: { _ref: string }; alt?: string; [k: string]: any } | null;

export type Post = {
  title: string;
  slug: string;
  publishedAt: string;
  excerpt?: string;
  cover?: SanityImage;
  body?: PortableTextBlock[];
  readingMinutes?: number;
};

export type CaseStudy = {
  title: string;
  slug: string;
  clientType: "individual" | "company";
  client?: string;
  industry?: string;
  summary?: string;
  cover?: SanityImage;
  body?: PortableTextBlock[];
};

export type Settings = {
  fullName?: string;
  headline?: string;
  portrait?: SanityImage;
  videoUrl?: string;
  availability?: string;
  clientLogos?: { asset?: { _ref: string }; alt: string }[];
};

/* ── Sample content: shown only until a Sanity project is connected ── */
const sampleBody = (text: string): PortableTextBlock[] => [
  { _type: "block", _key: "a", style: "normal", markDefs: [], children: [{ _type: "span", _key: "a1", text, marks: [] }] },
];

const samplePosts: Post[] = [
  { title: "Why your best post is the one you almost didn’t write", slug: "best-post-almost-didnt-write", publishedAt: "2026-12-01", excerpt: "[Sample post — replace in Sanity.]", body: sampleBody("[Sample post body — write the real one in Sanity Studio at /studio.]"), readingMinutes: 4 },
  { title: "Ghostwriting isn’t pretending — it’s translating", slug: "ghostwriting-is-translating", publishedAt: "2026-11-17", excerpt: "[Sample post — replace in Sanity.]", body: sampleBody("[Sample post body.]"), readingMinutes: 6 },
  { title: "The first line does 80% of the work", slug: "first-line-does-the-work", publishedAt: "2026-11-03", excerpt: "[Sample post — replace in Sanity.]", body: sampleBody("[Sample post body.]"), readingMinutes: 3 },
];

const sampleWork: CaseStudy[] = [
  { title: "[Case study — a founder’s first 90 days on LinkedIn]", slug: "sample-founder", clientType: "individual", client: "[Founder]", industry: "[Industry]", summary: "[One line on the brief and what changed for the client.]", body: sampleBody("[Sample case study — replace in Sanity.]") },
  { title: "[Case study — one voice across five executives]", slug: "sample-leadership", clientType: "company", client: "[Leadership team]", industry: "[Industry]", summary: "[One line on the brief and what changed for the client.]", body: sampleBody("[Sample case study.]") },
  { title: "[Case study — turning a product launch into a story]", slug: "sample-launch", clientType: "company", client: "[Company page]", industry: "[Industry]", summary: "[One line on the brief and what changed for the client.]", body: sampleBody("[Sample case study.]") },
];

const sampleSettings: Settings = { availability: "Now taking new clients", clientLogos: [] };

export type LinkedInPost = { url: string; postedAt: string; text?: string; image?: SanityImage };

const sampleLinkedIn: LinkedInPost[] = [
  { url: "https://www.linkedin.com/", postedAt: "2026-12-10", text: "[Sample LinkedIn post — add real ones in Sanity under “LinkedIn posts”.]\n\nA strong first line that earns the click.\n\nTwo or three short lines that sound exactly like James, ending on a clear point of view." },
  { url: "https://www.linkedin.com/", postedAt: "2026-12-03", text: "[Sample LinkedIn post.]\n\nMost people don’t have a writing problem. They have a deciding problem." },
  { url: "https://www.linkedin.com/", postedAt: "2026-11-26", text: "[Sample LinkedIn post.]\n\nThe best ghostwriting is invisible. Here’s what that actually takes." },
];

export async function getLinkedInPosts(limit = 3): Promise<LinkedInPost[]> {
  if (!sanityEnabled) return sampleLinkedIn.slice(0, limit);
  return (await sanityFetch<LinkedInPost[]>(`*[_type=="linkedinPost" && hidden != true && defined(url)] | order(postedAt desc)[0...$limit]{url, postedAt, text, image}`, { limit })) ?? [];
}

/* ── Queries ── */
const postFields = `title, "slug": slug.current, publishedAt, excerpt, cover,
  "readingMinutes": round(length(pt::text(body)) / 5 / 220) + 1`;
const workFields = `title, "slug": slug.current, clientType, client, industry, summary, cover`;

export async function getPosts(limit = 50): Promise<Post[]> {
  if (!sanityEnabled) return samplePosts.slice(0, limit);
  return (await sanityFetch<Post[]>(`*[_type=="post" && defined(slug.current)] | order(publishedAt desc)[0...$limit]{${postFields}}`, { limit })) ?? [];
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!sanityEnabled) return samplePosts.find((p) => p.slug === slug) ?? null;
  return sanityFetch<Post>(`*[_type=="post" && slug.current==$slug][0]{${postFields}, body}`, { slug });
}

export async function getWork(opts: { featuredOnly?: boolean; limit?: number } = {}): Promise<CaseStudy[]> {
  const limit = opts.limit ?? 50;
  if (!sanityEnabled) return sampleWork.slice(0, limit);
  const filter = opts.featuredOnly ? ` && featured != false` : "";
  return (
    (await sanityFetch<CaseStudy[]>(
      `*[_type=="caseStudy" && defined(slug.current)${filter}] | order(coalesce(order, 999) asc, _createdAt desc)[0...$limit]{${workFields}}`,
      { limit },
    )) ?? []
  );
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  if (!sanityEnabled) return sampleWork.find((w) => w.slug === slug) ?? null;
  return sanityFetch<CaseStudy>(`*[_type=="caseStudy" && slug.current==$slug][0]{${workFields}, body}`, { slug });
}

export async function getSettings(): Promise<Settings> {
  if (!sanityEnabled) return sampleSettings;
  return (await sanityFetch<Settings>(`*[_type=="siteSettings"][0]{fullName, headline, portrait, availability, clientLogos, "videoUrl": coalesce(portraitVideo.asset->url, portraitVideoUrl)}`)) ?? {};
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
