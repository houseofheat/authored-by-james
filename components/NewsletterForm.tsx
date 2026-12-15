"use client";

import { useId, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Honeypot } from "./Honeypot";
import { submitLead } from "./leadClient";
import { track } from "./track";

/**
 * With a Substack URL set, the form hands the email straight to Substack's subscribe page
 * (new tab, pre-filled) so Substack handles confirmation. Without one, it's stored as a lead.
 */
export function NewsletterForm({ where }: { where: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const started = useRef(Date.now());

  if (site.substackUrl) {
    return (
      <form action={`${site.substackUrl}/subscribe`} method="get" target="_blank" onSubmit={() => { track("newsletter_substack", { where }); setState("done"); }}>
        <label htmlFor={`${id}-nl`} className="sr-only">Email</label>
        <input id={`${id}-nl`} className="field" type="email" name="email" inputMode="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className="btn btn-dark" type="submit">{state === "done" ? "Check the new tab" : "Subscribe"}</button>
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

  if (state === "done") return <p role="status"><strong>You’re on the list.</strong> See you Tuesday.</p>;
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
