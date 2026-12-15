import { defineField, defineType } from "sanity";

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Past work",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(120) }),
    defineField({ name: "slug", type: "slug", options: { source: "title", maxLength: 96 }, validation: (r) => r.required() }),
    defineField({
      name: "clientType",
      title: "Client type",
      type: "string",
      options: { list: [{ title: "Individual", value: "individual" }, { title: "Company", value: "company" }], layout: "radio" },
      initialValue: "individual",
      validation: (r) => r.required(),
    }),
    defineField({ name: "client", title: "Client name or description", type: "string", description: "e.g. “Founder, fintech scale-up” if the client is confidential." }),
    defineField({ name: "industry", type: "string" }),
    defineField({ name: "summary", type: "text", rows: 3, description: "One or two lines: the brief and what changed.", validation: (r) => r.max(240) }),
    defineField({ name: "cover", title: "Cover image (optional)", type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", type: "string", title: "Alt text" })] }),
    defineField({ name: "featured", title: "Show on home page", type: "boolean", initialValue: true }),
    defineField({ name: "order", title: "Sort order", type: "number", description: "Lower numbers show first." }),
    defineField({
      name: "body",
      type: "array",
      of: [
        { type: "block" },
        { type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", type: "string", title: "Alt text" })] },
      ],
    }),
  ],
  orderings: [{ title: "Sort order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "client", media: "cover" } },
});
