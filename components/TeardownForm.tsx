"use client";

import { useId, useRef, useState } from "react";
import { Honeypot } from "./Honeypot";
import { submitLead } from "./leadClient";
import { track } from "./track";

const looksLikeLinkedIn = (v: string) => /linkedin\.com\/(in|company)\/[^/\s]+/i.test(v);

/** Two-step lead magnet: LinkedIn URL first (low friction), then the email to send the teardown to. */
export function TeardownForm({ where, note = true }: { where: string; note?: boolean }) {
  const id = useId();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(Date.now());
  const emailRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === 1) {
      const clean = url.trim();
      if (!looksLikeLinkedIn(clean)) {
        setError("That doesn’t look like a LinkedIn profile link — it should look like linkedin.com/in/your-name.");
        return;
      }
      setUrl(clean.startsWith("http") ? clean : `https://${clean}`);
      setStep(2);
      track("teardown_step1", { where });
      requestAnimationFrame(() => emailRef.current?.focus());
      return;
    }
    setBusy(true);
    try {
      await submitLead("teardown", { linkedin: url, email }, started.current, hp);
      track("lead_teardown", { where });
      setStep(3);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (step === 3) {
    return (
      <div className="success-card" role="status">
        <p><strong>Got it — your teardown is in the queue.</strong></p>
        <p>James will email {email} within 48 hours with a written review of your profile.</p>
      </div>
    );
  }

  return (
    <>
      <form className="inline-form pill" onSubmit={onSubmit} noValidate>
        {step === 1 ? (
          <>
            <label htmlFor={`${id}-url`} className="sr-only">Your LinkedIn profile URL</label>
            <input id={`${id}-url`} className="field" type="url" inputMode="url" autoComplete="url" placeholder="Paste your LinkedIn URL" value={url} onChange={(e) => setUrl(e.target.value)} required />
            <button className="btn btn-navy" type="submit">Get a free profile teardown</button>
          </>
        ) : (
          <>
            <label htmlFor={`${id}-email`} className="sr-only">Your email address</label>
            <input ref={emailRef} id={`${id}-email`} className="field" type="email" inputMode="email" autoComplete="email" placeholder="Where should James send it?" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button className="btn btn-navy" type="submit" disabled={busy}>{busy ? "Sending…" : "Send my teardown"}</button>
          </>
        )}
        <Honeypot value={hp} onChange={setHp} />
      </form>
      {error ? (
        <p className="form-status err" role="alert">{error}</p>
      ) : (
        note && <p className="hero-note">{step === 1 ? "A short written review of your profile and recent posts, in your inbox within 48 hours." : "Last step — no spam, just your teardown."}</p>
      )}
    </>
  );
}
