import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityEnabled } from "./env";

export const client = sanityEnabled
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      token: process.env.SANITY_API_READ_TOKEN || undefined,
      perspective: "published",
    })
  : null;

/** Fetch with tag-based caching; the /api/revalidate webhook clears the "sanity" tag on publish. */
export async function sanityFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!client) return null;
  try {
    return await client.fetch<T>(query, params, { next: { revalidate: 3600, tags: ["sanity"] } });
  } catch (err) {
    console.error("[sanity] fetch failed", err);
    return null;
  }
}
