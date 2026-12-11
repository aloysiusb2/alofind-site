// POST { lines: [{ handle, variant, qty }] } → the server's prices for this cart (same calculation as /api/orders).
import { NextResponse } from "next/server";
import { pricer } from "@/lib/server-pricing";
export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const r = pricer.quote(b?.lines);
  if (!r.ok) return NextResponse.json({ error: r.error, problems: r.problems }, { status: r.status });
  return NextResponse.json({ quote: r.quote }, { headers: { "Cache-Control": "no-store" } });
}
