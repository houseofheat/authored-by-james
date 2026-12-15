import { createSign } from "node:crypto";

/**
 * Appends each lead as a row in a Google Sheet, via a Google Cloud service account.
 * The sheet must be shared (Editor) with GOOGLE_SERVICE_ACCOUNT_EMAIL.
 * No SDK: a signed JWT is exchanged for an access token, then the Sheets REST API is called.
 */

export const LEAD_COLUMNS = [
  "Received",
  "Type",
  "Name",
  "Email",
  "Phone",
  "LinkedIn",
  "Company",
  "Writing for",
  "Timeline",
  "Message",
  "Newsletter",
  "Submitted on",
  "First page",
  "Referrer",
  "UTM source",
  "UTM medium",
  "UTM campaign",
  "Status",
] as const;

export type LeadRow = Partial<Record<(typeof LEAD_COLUMNS)[number], string>>;

const SHEET_ID = process.env.LEADS_SHEET_ID || "";
const TAB = process.env.LEADS_SHEET_TAB || "Leads";
const CLIENT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "";
const PRIVATE_KEY = (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

export const leadStoreEnabled = Boolean(SHEET_ID && CLIENT_EMAIL && PRIVATE_KEY);

let cached: { token: string; exp: number } | null = null;

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

export function signServiceJwt(email: string, key: string, now = Math.floor(Date.now() / 1000)) {
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({ iss: email, scope: "https://www.googleapis.com/auth/spreadsheets", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  return `${header}.${claims}.${b64url(signer.sign(key))}`;
}

async function accessToken() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signServiceJwt(CLIENT_EMAIL, PRIVATE_KEY) }),
  });
  if (!res.ok) throw new Error(`Google token ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, exp: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

const api = (path: string) => `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${encodeURIComponent(path)}`;

/** Stop a cell being read as a formula when the sheet is opened (CSV/formula injection). */
const safe = (v = "") => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

let headerChecked = false;

async function ensureHeader(token: string) {
  if (headerChecked) return;
  const res = await fetch(api(`${TAB}!A1:A1`), { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Sheets read ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { values?: string[][] };
  if (!data.values?.[0]?.[0]) {
    const put = await fetch(`${api(`${TAB}!A1`)}?valueInputOption=RAW`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [LEAD_COLUMNS as unknown as string[]] }),
    });
    if (!put.ok) throw new Error(`Sheets header ${put.status}: ${(await put.text()).slice(0, 200)}`);
  }
  headerChecked = true;
}

export async function appendLead(row: LeadRow) {
  if (!leadStoreEnabled) return false;
  const token = await accessToken();
  await ensureHeader(token);
  const values = [LEAD_COLUMNS.map((c) => safe(row[c]))];
  const res = await fetch(`${api(`${TAB}!A1`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ values }),
  });
  if (!res.ok) throw new Error(`Sheets append ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return true;
}
