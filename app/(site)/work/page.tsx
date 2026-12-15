import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { WorkFilter } from "@/components/WorkFilter";
import { getWork } from "@/lib/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Past work",
  description: "Selected ghostwriting and LinkedIn content work for founders, executives and companies.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const work = await getWork();
  return (
    <div className="container section-last">
      <header className="page-head">
        <p className="eyebrow">Past work</p>
        <h1>Words that moved <span className="accent">the right people.</span></h1>
        <p className="lead">A selection of work for individuals and companies. Some clients prefer to stay anonymous — that’s the job.</p>
      </header>
      <div style={{ marginTop: 24 }}>
        <WorkFilter work={work} />
      </div>
      <CtaBand where="work" />
    </div>
  );
}
