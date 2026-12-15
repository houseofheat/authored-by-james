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
      title: "Post text",
      type: "text",
      rows: 8,
      description: "Paste the post (or its opening lines). Line breaks are kept; long posts are trimmed with “…see more”.",
      validation: (r) => r.required().max(3000),
    }),
    defineField({ name: "image", title: "Image (optional)", type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", type: "string", title: "Alt text" })] }),
    defineField({ name: "hidden", title: "Hide from the site", type: "boolean", initialValue: false }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "postedAt", direction: "desc" }] }],
  preview: { select: { title: "text", subtitle: "postedAt", media: "image" } },
});
