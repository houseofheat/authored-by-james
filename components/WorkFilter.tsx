"use client";

import { useState } from "react";
import type { CaseStudy } from "@/lib/content";
import { WorkCard } from "./Cards";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "individual", label: "Individuals" },
  { id: "company", label: "Companies" },
] as const;

export function WorkFilter({ work }: { work: CaseStudy[] }) {
  const [f, setF] = useState<(typeof FILTERS)[number]["id"]>("all");
  const shown = f === "all" ? work : work.filter((w) => w.clientType === f);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter past work">
        {FILTERS.map((x) => (
          <button key={x.id} type="button" className="chip" aria-pressed={f === x.id} onClick={() => setF(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="work-grid">
        {shown.map((w) => <WorkCard key={w.slug} w={w} />)}
      </div>
      {!shown.length && <p className="lead">Nothing here yet — check back soon.</p>}
    </>
  );
}
