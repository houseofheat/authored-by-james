import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "portrait",
      title: "Portrait of James (home page)",
      type: "image",
      options: { hotspot: true },
      description: "Portrait orientation works best. The signature is laid over the bottom of the photo, so a darker or plainer lower third reads best.",
    }),
    defineField({ name: "availability", title: "Availability note", type: "string", description: "Shown on the portrait, e.g. “Now taking 2 new retainers for Q1”. Leave empty to hide." }),
    defineField({
      name: "clientLogos",
      title: "“Trusted by” logos",
      type: "array",
      of: [{ type: "image", fields: [defineField({ name: "alt", type: "string", title: "Company name", validation: (r) => r.required() })] }],
      description: "Leave empty to hide the strip. Use single-colour PNG or SVG logos.",
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
