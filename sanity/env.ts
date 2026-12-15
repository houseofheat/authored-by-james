export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "16pug8tk";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";
/** True once a Sanity project is connected. Until then the site shows built-in sample content. */
export const sanityEnabled = Boolean(projectId);
