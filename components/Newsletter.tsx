import { NewsletterForm } from "./NewsletterForm";

export function Newsletter({ where }: { where: string }) {
  return (
    <div className="newsletter">
      <p>
        <strong>One sharp LinkedIn idea, every Tuesday.</strong> <span style={{ color: "var(--muted)" }}>No fluff, unsubscribe anytime.</span>
      </p>
      <NewsletterForm where={where} />
    </div>
  );
}
