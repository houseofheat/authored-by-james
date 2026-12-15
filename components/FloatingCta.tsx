"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { track } from "./track";

/**
 * "Start a brief" button that slides in once the visitor scrolls past the first screen
 * (so it never covers the hero form), and hides again while a contact form is on screen.
 */
export function FloatingCta() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const targets = document.querySelectorAll("[data-hide-float]");
    if (!targets.length) {
      setFormInView(false);
      return;
    }
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setFormInView(visible.size > 0);
    }, { threshold: 0.15 });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  if (pathname.startsWith("/contact")) return null;
  const show = scrolled && !formInView;

  return (
    <div className={`float-cta${show ? " show" : ""}`} aria-hidden={!show}>
      <Link href="/contact" className="btn btn-navy" tabIndex={show ? 0 : -1} onClick={() => track("cta_start_brief", { where: "floating" })}>
        Start a brief <span aria-hidden="true">→</span>
      </Link>
      {site.linkedinUrl && (
        <a className="li" href={site.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="James on LinkedIn" tabIndex={show ? 0 : -1}>
          in
        </a>
      )}
    </div>
  );
}
