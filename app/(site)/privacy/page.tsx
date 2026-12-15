import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" }, robots: { index: false } };

export default function PrivacyPage() {
  return (
    <div className="container section-last">
      <header className="page-head">
        <h1>Privacy</h1>
        <p className="lead">[Draft — have this reviewed before launch.]</p>
      </header>
      <div className="prose">
        <h2>What I collect</h2>
        <p>When you use a form on this site, I receive what you enter: your name, email address, phone number (if given), LinkedIn profile link, company and message, plus the page you were on and how you arrived (for example a campaign link).</p>
        <h2>Why</h2>
        <p>Only to reply to your enquiry, prepare a profile teardown you asked for, or send a proposal. I don’t sell or share your details.</p>
        <h2>Services I use</h2>
        <p>Enquiries are stored in a private Google Sheet and delivered by email via Resend. Newsletter sign-ups are handled by Substack (or Beehiiv). Anonymous visit statistics are collected by Vercel Analytics, which does not use cookies.</p>
        <h2>Your rights</h2>
        <p>You can ask me to see, correct or delete your details at any time — just reply to any email from me. [Add contact email and legal entity.]</p>
      </div>
    </div>
  );
}
