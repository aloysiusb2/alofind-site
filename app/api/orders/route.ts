import { NextResponse } from "next/server";
export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const c = b?.customer || {};
  if (!c.name || !c.phone || !c.town || !c.address || !Array.isArray(b.lines) || !b.lines.length) return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
  const id = "AF" + Date.now().toString(36).toUpperCase();
  const order = { id, createdAt: new Date().toISOString(), customer: { name: String(c.name).slice(0, 120), phone: String(c.phone).slice(0, 20), email: String(c.email || "").slice(0, 120), town: String(c.town).slice(0, 80), address: String(c.address).slice(0, 300), payment: "cod" },
    lines: b.lines.slice(0, 50).map((l: any) => ({ handle: String(l.handle), title: String(l.title), variant: String(l.variant || ""), price: Number(l.price), qty: Math.max(1, Math.min(99, Number(l.qty) || 1)) })), delivery: Number(b.delivery) || 0, note: String(b.note || "").slice(0, 300) };
  // Server must recompute totals from the catalogue before launch (Phase 4 hardening).
  const hook = process.env.ORDER_WEBHOOK_URL;
  if (hook) {
    try { const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) }); if (!r.ok) throw new Error(String(r.status)); }
    catch { return NextResponse.json({ error: "Order service unavailable. Please WhatsApp 0729 029 114." }, { status: 502 }); }
  } else console.log("ORDER", JSON.stringify(order));
  return NextResponse.json({ id });
}
