import { Analytics } from "@vercel/analytics/next";
import { Attribution } from "@/components/Attribution";
import { FloatingCta } from "@/components/FloatingCta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  description: site.description,
  serviceType: ["Ghostwriting", "LinkedIn content writing", "Executive thought leadership"],
  ...(site.linkedinUrl ? { sameAs: [site.linkedinUrl] } : {}),
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <FloatingCta />
      <Attribution />
      <Analytics />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
