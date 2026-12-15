import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { appendLead, leadStoreEnabled, type LeadRow } from "@/lib/leadStore";
import { newsletterProvider, subscribeBeehiiv } from "@/lib/newsletter";

const text = (max: number) => z.string().trim().max(max).optional().default("");
const email = z.string().trim().toLowerCase().email().max(200);

const Common = { page: text(200), attribution: z.record(z.string(), z.string().max(200)).optional().default({}), elapsed: z.number().optional().default(0), website: text(200) };

const Lead = z.discriminatedUnion("type", [
  z.object({ type: z.literal("teardown"), email, linkedin: z.string().trim().max(300).regex(/linkedin\.com\//i), ...Common }),
  z.object({
    type: z.literal("brief"),
    email,
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().max(40).regex(/^[0-9+().\-\s]*$/).optional().default(""),
    linkedin: text(300),
    company: text(160),
    writingFor: text(60),
    timeline: text(60),
    message: text(4000),
    ...Common,
  }),
  z.object({ type: z.literal("newsletter"), email, ...Common }),
]);
type Lead = z.infer<typeof Lead>;

/* Best-effort per-instance rate limit: 5 submissions / 10 min / IP. */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const LABEL: Record<Lead["type"], string> = { teardown: "Profile teardown request", brief: "New brief", newsletter: "Newsletter sign-up" };

function notifyEmail(lead: Lead) {
  const rows: [string, string][] = [["Email", lead.email]];
  if (lead.type === "brief") {
    rows.unshift(["Name", lead.name]);
    rows.push(["Phone", lead.phone], ["Company", lead.company], ["LinkedIn", lead.linkedin], ["Writing for", lead.writingFor], ["Timeline", lead.timeline], ["Success looks like", lead.message]);
  }
  if (lead.type === "teardown") rows.push(["LinkedIn", lead.linkedin]);
  rows.push(["Submitted on", lead.page], ...Object.entries(lead.attribution).map(([k, v]) => [k.replace("utm_", "UTM ").replace("landing", "First page"), v] as [string, string]));
  const filled = rows.filter(([, v]) => v);
  const who = lead.type === "brief" ? lead.name : lead.email;
  return {
    subject: `${LABEL[lead.type]} — ${who}`,
    text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#16181d">
      <p style="font-size:18px;margin:0 0 16px"><strong>${esc(LABEL[lead.type])}</strong></p>
      <table cellpadding="6" style="border-collapse:collapse">${filled
        .map(([k, v]) => `<tr><td style="color:#6a6f78;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`)
        .join("")}</table>
      <p style="color:#6a6f78;font-size:13px;margin-top:20px">Reply to this email to answer them directly.</p></div>`,
  };
}

function confirmationEmail(lead: Lead) {
  if (lead.type === "teardown")
    return {
      subject: "Your LinkedIn profile teardown is on its way",
      text: `Thanks for asking for a profile teardown.\n\nI'll review ${lead.linkedin} and send you a short written teardown within 48 hours.\n\nJames\nAuthored by James`,
    };
  if (lead.type === "brief")
    return {
      subject: "Thanks — I’ve got your brief",
      text: `Hi ${lead.name.split(" ")[0]},\n\nThanks for getting in touch. I'll read your brief properly and come back to you within one working day with next steps and a tailored quote.\n\nJames\nAuthored by James`,
    };
  return null;
}


/** Optional Slack alert via an incoming webhook (SLACK_WEBHOOK_URL). Best-effort: never blocks the lead. */
async function notifySlack(lead: Lead) {
  const hook = process.env.SLACK_WEBHOOK_URL;
  if (!hook) return false;
  const n = notifyEmail(lead);
  const icon = lead.type === "brief" ? ":memo:" : lead.type === "teardown" ? ":mag:" : ":email:";
  const body = n.text.split("\n").map((l) => { const i = l.indexOf(": "); return i > 0 ? `*${l.slice(0, i)}:* ${l.slice(i + 2)}` : l; }).join("\n");
  try {
    const res = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: `${icon} *${n.subject}*\n${body}`, unfurl_links: false }),
    });
    if (!res.ok) console.error("[lead] slack failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("[lead] slack failed", err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many requests — please try again in a few minutes." }, { status: 429 });

  const parsed = Lead.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check your details and try again." }, { status: 400 });
  }
  const lead = parsed.data;

  // Bots: filled the hidden field, or submitted faster than a person can. Pretend it worked.
  if (lead.website || lead.elapsed < 2000) return NextResponse.json({ ok: true });

  const a = lead.attribution;
  const row: LeadRow = {
    Received: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
    Type: LABEL[lead.type],
    Email: lead.email,
    "Submitted on": lead.page,
    "First page": a.landing,
    Referrer: a.referrer,
    "UTM source": a.utm_source,
    "UTM medium": a.utm_medium,
    "UTM campaign": a.utm_campaign,
    Status: "New",
  };
  if (lead.type === "brief") Object.assign(row, { Name: lead.name, Phone: lead.phone, LinkedIn: lead.linkedin, Company: lead.company, "Writing for": lead.writingFor, Timeline: lead.timeline, Message: lead.message });
  if (lead.type === "teardown") row.LinkedIn = lead.linkedin;

  // Newsletter: Beehiiv is subscribed here; Substack is handled in the browser (no API), so it's recorded as handed off.
  if (lead.type === "newsletter") {
    if (newsletterProvider === "beehiiv") {
      try {
        await subscribeBeehiiv(lead.email, a);
        row.Newsletter = "Beehiiv: subscribed";
      } catch (err) {
        console.error("[lead] beehiiv failed", err);
        row.Newsletter = "Beehiiv: FAILED — add manually";
      }
    } else {
      row.Newsletter = "Sent to Substack to confirm";
    }
  }

  // 1. Save the lead (source of truth). 2. Email James. Either succeeding counts as received.
  let stored = false;
  try {
    stored = await appendLead(row);
  } catch (err) {
    console.error("[lead] sheet append failed", err);
  }

  const slacked = await notifySlack(lead);

  let emailed = false;
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL;
  if (key && to && from && lead.type !== "newsletter") {
    const resend = new Resend(key);
    const n = notifyEmail(lead);
    const { error } = await resend.emails.send({ from, to: to.split(",").map((x) => x.trim()), replyTo: lead.email, subject: n.subject, text: n.text, html: n.html });
    if (error) console.error("[lead] notify failed", error);
    else emailed = true;

    const c = process.env.SEND_CONFIRMATIONS === "true" ? confirmationEmail(lead) : null;
    if (c) {
      const r = await resend.emails.send({ from, to: lead.email, replyTo: to.split(",")[0].trim(), subject: c.subject, text: c.text });
      if (r.error) console.error("[lead] confirmation failed", r.error);
    }
  }

  const configured = leadStoreEnabled || Boolean(key && to && from) || Boolean(process.env.SLACK_WEBHOOK_URL);
  if (configured && !stored && !emailed && !slacked) {
    return NextResponse.json({ ok: false, error: "Couldn’t send just now — please try again in a moment." }, { status: 502 });
  }
  if (!configured) console.warn("[lead] no sheet or email configured — lead logged only", { type: lead.type, email: lead.email });
  return NextResponse.json({ ok: true, stored, emailed, slacked });
}
