import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { LinkedInIcon } from "./LinkedInIcon";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link href="/" aria-label="Authored by James — home">
          <Image src="/brand/logo-white.png" alt="Authored by James" width={1200} height={580} />
        </Link>
        <div className="footer-right">
          <small>
            © {new Date().getFullYear()} Authored by James · <Link href="/privacy">Privacy</Link>
          </small>
          {site.linkedinUrl && (
            <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer" className="footer-li" aria-label="James on LinkedIn">
              <LinkedInIcon size={20} />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
