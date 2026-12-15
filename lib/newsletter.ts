/**
 * Newsletter provider switch. Set NEXT_PUBLIC_NEWSLETTER_PROVIDER to:
 *  - "substack" (default): Substack has no public API for adding subscribers, so the browser opens
 *    Substack's own subscribe page with the email pre-filled; the email is also saved to the lead sheet.
 *  - "beehiiv": the email is added server-side through Beehiiv's API (no new tab).
 * Moving from Substack to Beehiiv: import the Substack subscriber export into Beehiiv, then flip the variable.
 */
export const newsletterProvider = (process.env.NEXT_PUBLIC_NEWSLETTER_PROVIDER || "substack").toLowerCase() as "substack" | "beehiiv";

export async function subscribeBeehiiv(email: string, utm: Record<string, string>) {
  const pub = process.env.BEEHIIV_PUBLICATION_ID;
  const key = process.env.BEEHIIV_API_KEY;
  if (!pub || !key) throw new Error("Beehiiv is not configured");
  const res = await fetch(`https://api.beehiiv.com/v2/publications/${pub}/subscriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      reactivate_existing: false,
      send_welcome_email: true,
      utm_source: utm.utm_source || "authoredbyjames.com",
      utm_medium: utm.utm_medium || "website",
      utm_campaign: utm.utm_campaign || undefined,
      referring_site: "https://authoredbyjames.com",
    }),
  });
  if (!res.ok) throw new Error(`Beehiiv ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
