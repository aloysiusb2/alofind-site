// Places an order. Every amount is recalculated here from the catalogue (lib/pricing.ts);
// prices, subtotal, discounts, delivery and totals sent by the browser are never used.
// If what the customer saw differs from the server calculation, the order is refused (409)
// and the fresh quote is returned so the cart can update.
import { NextResponse } from "next/server";
import { pricer } from "@/lib/server-pricing";
const bad = (error: string, status = 400, extra: object = {}) => NextResponse.json({ error, ...extra }, { status });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return bad("Bad request"); }
  const c = b?.customer || {};
  const customer = { name: str(c.name, 120), phone: str(c.phone, 20), email: str(c.email, 120), town: str(c.town, 80), address: str(c.address, 300), payment: "cod" };
  if (!customer.name || !customer.phone || !customer.town || !customer.address) return bad("Please fill in all required fields.");
  if (!/^[0-9+ ]{9,15}$/.test(customer.phone)) return bad("Please enter a valid phone number.");

  const r = pricer.quote(b?.lines);
  if (!r.ok) return bad(r.error, r.status, { problems: r.problems });
  const q = r.quote;
  const diffs = pricer.differences(b.lines, q, b.expectedTotal);
  if (diffs.length) return bad("Your cart has changed since you opened checkout. Please check the new total and place the order again.", 409, { changes: diffs, quote: q });

  const id = "AF" + Date.now().toString(36).toUpperCase();
  const order = { id, createdAt: new Date().toISOString(), customer,
    lines: q.lines.map(l => ({ handle: l.handle, title: l.title, variant: l.variant, price: l.unitPrice, qty: l.qty, lineTotal: l.lineTotal })),
    subtotal: q.subtotal, discount: q.discount, delivery: q.delivery, tax: q.tax, total: q.total, currency: q.currency, note: str(b.note, 300) };
  const hook = process.env.ORDER_WEBHOOK_URL;
  if (hook) {
    try { const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) }); if (!res.ok) throw new Error(String(res.status)); }
    catch { return bad("Order service unavailable. Please WhatsApp 0729 029 114.", 502); }
  } else console.log("ORDER", JSON.stringify(order));
  return NextResponse.json({ id, total: q.total });
}
