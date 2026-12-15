"use client";

import { useId, useRef, useState } from "react";
import { Honeypot } from "./Honeypot";
import { submitLead } from "./leadClient";
import { track } from "./track";

const FOR_OPTIONS = ["Myself", "An executive", "My leadership team", "Our company page", "Not sure yet"];
const WHEN_OPTIONS = ["This month", "Next quarter", "Just exploring"];

function ChipGroup({ legend, options, value, onChange, name }: { legend: string; options: string[]; value: string; onChange: (v: string) => void; name: string }) {
  return (
    <fieldset className="full">
      <legend>{legend}</legend>
      <div className="chips" role="radiogroup" aria-label={legend}>
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={value === o} className="chip" name={name} onClick={() => onChange(o)}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function BriefForm({ initialFor, where }: { initialFor?: string; where: string }) {
  const id = useId();
  const started = useRef(Date.now());
  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    linkedin: "",
    company: "",
    writingFor: initialFor === "company" ? "Our company page" : initialFor === "team" ? "My leadership team" : "Myself",
    timeline: "",
    message: "",
  });
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) {
      setError("Please add your name and a valid email so James can reply.");
      return;
    }
    setState("busy");
    try {
      await submitLead("brief", f, started.current, hp);
      track("lead_brief", { where, writingFor: f.writingFor });
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="success-card" role="status" data-hide-float>
        <p><strong>Thanks, {f.name.split(" ")[0]} — your brief is with James.</strong></p>
        <p>You’ll get a reply at {f.email} within one working day, with next steps and a tailored quote.</p>
      </div>
    );
  }

  return (
    <form className="brief" onSubmit={onSubmit} noValidate data-hide-float>
      <label htmlFor={`${id}-name`}>
        Name
        <input id={`${id}-name`} className="field" type="text" autoComplete="name" value={f.name} onChange={(e) => set("name")(e.target.value)} required />
      </label>
      <label htmlFor={`${id}-email`}>
        Work email
        <input id={`${id}-email`} className="field" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email")(e.target.value)} required />
      </label>
      <label htmlFor={`${id}-phone`}>
        <span>Phone <span className="opt">(optional)</span></span>
        <input id={`${id}-phone`} className="field" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set("phone")(e.target.value)} />
      </label>
      <label htmlFor={`${id}-co`}>
        <span>Company <span className="opt">(optional)</span></span>
        <input id={`${id}-co`} className="field" type="text" autoComplete="organization" value={f.company} onChange={(e) => set("company")(e.target.value)} />
      </label>
      <label htmlFor={`${id}-li`} className="full">
        <span>LinkedIn URL <span className="opt">(optional)</span></span>
        <input id={`${id}-li`} className="field" type="url" inputMode="url" value={f.linkedin} onChange={(e) => set("linkedin")(e.target.value)} />
      </label>
      <ChipGroup legend="I’m writing for…" name="writingFor" options={FOR_OPTIONS} value={f.writingFor} onChange={set("writingFor")} />
      <ChipGroup legend="When would you like to start?" name="timeline" options={WHEN_OPTIONS} value={f.timeline} onChange={set("timeline")} />
      <label htmlFor={`${id}-msg`} className="full">
        What would success look like?
        <textarea id={`${id}-msg`} className="field" rows={4} value={f.message} onChange={(e) => set("message")(e.target.value)} placeholder="e.g. Two posts a week that sound like me, and more inbound from the right people." />
      </label>
      <Honeypot value={hp} onChange={setHp} />
      <button className="btn btn-navy full" type="submit" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send my brief"}</button>
      {error ? <p className="form-status err full" role="alert">{error}</p> : <p className="fine full">Reply within one working day. Your details are only used to answer your enquiry.</p>}
    </form>
  );
}
