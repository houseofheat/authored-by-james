import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "fullName", title: "James’s full name", type: "string", description: "Shown on the LinkedIn post cards." }),
    defineField({ name: "headline", title: "LinkedIn headline", type: "string", description: "e.g. “Ghostwriter for founders & leadership teams”. Shown under his name on the post cards." }),
    defineField({
      name: "portrait",
      title: "Portrait of James (home page)",
      type: "image",
      options: { hotspot: true },
      description: "Portrait orientation works best. The signature is laid over the bottom of the photo, so a darker or plainer lower third reads best.",
    }),
    defineField({
      name: "portraitVideo",
      title: "Portrait video (optional)",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      description:
        "Plays instead of the photo: silent, looping, no controls. Keep it short (5–15 s), MP4, ideally under 8 MB. The photo above is shown while it loads and to visitors who prefer reduced motion.",
    }),
    defineField({
      name: "portraitVideoUrl",
      title: "…or portrait video URL",
      type: "url",
      description: "Use instead of uploading, for an MP4 hosted elsewhere (e.g. Vercel Blob, Cloudinary, Mux). Must link straight to the .mp4 file.",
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
