import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Authored by James — LinkedIn ghostwriting";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const logo = await readFile(join(process.cwd(), "public/brand/logo-ink.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "linear-gradient(125deg,#F3F4F6 0%,#D5D8DC 34%,#EEF0F2 52%,#B8BDC4 78%,#DADDE1 100%)" }}>
        <div style={{ display: "flex", background: "#fff", borderRadius: 32, padding: "56px 72px", boxShadow: "0 30px 60px -30px rgba(22,24,29,.35)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={720} height={348} alt="" />
        </div>
        <div style={{ marginTop: 36, fontSize: 30, color: "#1B2A5E", letterSpacing: 1 }}>Your voice, written with intent.</div>
      </div>
    ),
    size,
  );
}
