import { TeardownForm } from "./TeardownForm";

export function CtaBand({ where }: { where: string }) {
  return (
    <section className="cta-band" aria-labelledby={`cta-${where}`} data-hide-float>
      <h2 id={`cta-${where}`}>Is your profile doing you justice?</h2>
      <p>Get a free, written teardown of your LinkedIn profile and recent posts — in your inbox within 48 hours.</p>
      <TeardownForm where={where} note={false} />
    </section>
  );
}
