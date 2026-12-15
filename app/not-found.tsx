import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="container section-last">
        <header className="page-head">
          <h1>This page has <span className="accent">gone quiet.</span></h1>
          <p className="lead">It may have moved. Try the <Link href="/">home page</Link>, the <Link href="/blog">journal</Link> or <Link href="/contact">get in touch</Link>.</p>
        </header>
      </main>
      <Footer />
    </>
  );
}
