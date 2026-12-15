import { defineField, defineType } from "sanity";

export const linkedinPost = defineType({
  name: "linkedinPost",
  title: "LinkedIn post",
  type: "document",
  description: "Posts shown in the “Trending on LinkedIn” section. The three most recent by “Posted on” appear on the home page; dates aren’t shown on the site.",
  fields: [
    defineField({
      name: "url",
      title: "Post link",
      type: "url",
      description: "On LinkedIn: ⋯ on the post → Copy link to post.",
      validation: (r) => r.required().uri({ scheme: ["https"] }).custom((v) => (!v || /linkedin\.com\//i.test(v) ? true : "Must be a linkedin.com link")),
    }),
    defineField({ name: "postedAt", title: "Posted on", type: "date", initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({
      name: "text",
      title: "Post text (optional)",
      type: "text",
      rows: 8,
      description:
        "Leave empty for LinkedIn’s own embed (post header + first few lines, no image). Paste the text to get the site-styled card instead: first 5 lines, then the image below.",
      validation: (r) => r.max(3000),
    }),
    defineField({ name: "image", title: "Post image (styled card only)", type: "image", options: { hotspot: true }, description: "Save the image from the LinkedIn post and upload it here. Shown under the first 5 lines.", fields: [defineField({ name: "alt", type: "string", title: "Alt text" })] }),
    defineField({ name: "hidden", title: "Hide from the site", type: "boolean", initialValue: false }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "postedAt", direction: "desc" }] }],
  preview: { select: { text: "text", url: "url", postedAt: "postedAt", media: "image" }, prepare: ({ text, url, postedAt, media }) => ({ title: text || (url ? decodeURIComponent(url.replace(/^.*\/posts\/[^_]+_/, "").replace(/-(share|activity|ugcpost)-.*$/i, "").replace(/-/g, " ")) : "LinkedIn post"), subtitle: postedAt, media }) },
});
