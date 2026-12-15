"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "authored-by-james",
  title: "Authored by James",
  basePath: "/studio",
  projectId: projectId || "missing-project-id",
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.divider(),
            S.documentTypeListItem("post").title("Journal posts"),
            S.documentTypeListItem("caseStudy").title("Past work"),
            S.documentTypeListItem("linkedinPost").title("LinkedIn posts"),
          ]),
    }),
  ],
  document: {
    // Site settings is a single document: hide it from "create new".
    newDocumentOptions: (prev) => prev.filter((t) => t.templateId !== "siteSettings"),
  },
  apiVersion,
});
