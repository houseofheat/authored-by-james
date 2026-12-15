"use client";

import { useId, useRef, useState } from "react";
import { newsletterProvider } from "@/lib/newsletter";
import { site } from "@/lib/site";
import { Honeypot } from "./Honeypot";
import { submitLead } from "./leadClient";
import { track } from "./track";

/**
 * Every sign-up is saved to the lead sheet first.
 * Substack: then hands off to Substack's subscribe page (new tab, email pre-filled) so Substack can confirm it.
 * Beehiiv (or no Substack URL): the server subscribes the email and the form confirms inline.
 */
export function NewsletterForm({ where }: { where: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const started = useRef(Date.now());
  const handOff = newsletterProvider === "substack" && Boolean(site.substackUrl);

  if (handOff) {
    // Native form submit opens Substack; a keepalive request records the sign-up without blocking it.
    const record = () => {
      submitLead("newsletter", { email }, started.current, hp, { keepalive: true }).catch(() => {});
      track("newsletter_substack", { where });
      setState("done");
    };
    return (
      <form action={`${site.substackUrl}/subscribe`} method="get" target="_blank" onSubmit={record}>
        <label htmlFor={`${id}-nl`} className="sr-only">Email</label>
        <input id={`${id}-nl`} className="field" type="email" name="email" inputMode="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className="btn btn-dark" type="submit">{state === "done" ? "Confirm in the new tab" : "Subscribe"}</button>
        <Honeypot value={hp} onChange={setHp} />
      </form>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    try {
      await submitLead("newsletter", { email }, started.current, hp);
      track("lead_newsletter", { where });
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  if (state === "done") return <p role="status"><strong>You’re on the list.</strong> Check your inbox to confirm.</p>;
  return (
    <form onSubmit={onSubmit}>
      <label htmlFor={`${id}-nl`} className="sr-only">Email</label>
      <input id={`${id}-nl`} className="field" type="email" inputMode="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <button className="btn btn-dark" type="submit" disabled={state === "busy"}>{state === "busy" ? "…" : "Subscribe"}</button>
      <Honeypot value={hp} onChange={setHp} />
      {state === "error" && <p className="form-status err" role="alert">{error}</p>}
    </form>
  );
}
