export const site = {
  name: "Authored by James",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://authoredbyjames.com").replace(/\/$/, ""),
  description:
    "LinkedIn ghostwriting, articles and executive content that sound like you on your best day — for founders, leaders and the companies behind them.",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "/contact",
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://www.linkedin.com/in/james-martin-938b2314/",
  substackUrl: (process.env.NEXT_PUBLIC_SUBSTACK_URL || "").replace(/\/$/, ""),
};

export const nav = [
  { href: "/work", label: "Past work" },
  { href: "/#how", label: "How it works" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export const isExternal = (href: string) => /^https?:\/\//.test(href);
