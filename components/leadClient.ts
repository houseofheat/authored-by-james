"use client";

export type LeadType = "teardown" | "brief" | "newsletter";

const UTM_KEY = "abj_attrib";

/** Remember where the visitor came from (first page + UTM tags) for the lead email. */
export function captureAttribution() {
  try {
    if (sessionStorage.getItem(UTM_KEY)) return;
    const p = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 100);
    });
    sessionStorage.setItem(UTM_KEY, JSON.stringify({ landing: window.location.pathname, referrer: document.referrer.slice(0, 200), ...utm }));
  } catch {
    /* storage blocked: fine */
  }
}

function attribution(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(UTM_KEY) || "{}");
  } catch {
    return {};
  }
}

export async function submitLead(type: LeadType, fields: Record<string, string>, startedAt: number, honeypot: string, opts: { keepalive?: boolean } = {}) {
  const res = await fetch("/api/lead", {
    method: "POST",
    keepalive: opts.keepalive,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, ...fields, page: window.location.pathname, attribution: attribution(), elapsed: Date.now() - startedAt, website: honeypot }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong. Please try again, or email directly.");
  return data;
}
