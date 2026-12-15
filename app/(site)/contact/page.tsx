import type { Metadata } from "next";
import { BriefForm } from "@/components/BriefForm";
import { SmartLink } from "@/components/SmartLink";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start a brief",
  description: "Tell James what you need — LinkedIn ghostwriting, profile rewrites, articles or executive content — and get a tailored quote within one working day.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const { for: initialFor } = await searchParams;
  return (
    <div className="container section-last">
      <div className="contact" style={{ paddingTop: 32 }}>
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="h2" style={{ marginTop: 12 }}>
            Every brief is different. <span className="accent">So is every quote.</span>
          </h1>
          <p className="lead">Tell me what you need and I’ll reply within one working day with next steps and a tailored proposal.</p>
          <div className="contact-aside">
            {site.bookingUrl !== "/contact" && (
              <SmartLink href={site.bookingUrl} className="btn btn-outline" style={{ justifySelf: "start" }}>Prefer to talk? Book 15 minutes</SmartLink>
            )}
            {site.linkedinUrl && <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer">Or message me on LinkedIn →</a>}
          </div>
        </div>
        <BriefForm initialFor={initialFor} where="contact" />
      </div>
    </div>
  );
}
