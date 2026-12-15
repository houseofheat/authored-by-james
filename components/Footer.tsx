import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link href="/" aria-label="Authored by James — home">
          <Image src="/brand/logo-white.png" alt="Authored by James" width={1200} height={580} />
        </Link>
        <small>
          © {new Date().getFullYear()} Authored by James
          {site.linkedinUrl && (
            <>
              {" · "}
              <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </>
          )}
          {" · "}
          <Link href="/privacy">Privacy</Link>
        </small>
      </div>
    </footer>
  );
}
