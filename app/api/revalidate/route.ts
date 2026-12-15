import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Sanity webhook: POST /api/revalidate?secret=SANITY_REVALIDATE_SECRET
 * Set this up in sanity.io/manage → API → Webhooks (trigger on create/update/delete).
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || req.nextUrl.searchParams.get("secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidateTag("sanity", "max");
  return NextResponse.json({ ok: true, revalidated: true });
}
