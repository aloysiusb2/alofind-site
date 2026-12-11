"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/Cart";
import { money } from "@/lib/catalogue";
import { site } from "@/data/site";
export default function Checkout() {
  const { lines, subtotal, clear, note, ready } = useCart(); const r = useRouter();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  if (!ready) return <div className="page" style={{ padding: 40 }}><p className="muted">Loading your cart…</p></div>;
  if (!lines.length) return <div className="page" style={{ padding: 40 }}><h2>Your cart is empty</h2></div>;
  const total = subtotal + site.deliveryFee;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer: f, lines, subtotal, delivery: site.deliveryFee, total, note }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setErr(j.error || "Could not place order. Please try again or WhatsApp us."); setBusy(false); return; }
    clear(); r.push(`/thank-you?o=${encodeURIComponent(j.id)}`);
  }
  return (<div className="page" style={{ padding: "24px 0", display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
    <form className="co" onSubmit={submit}><h2>Checkout</h2>
      <input name="name" placeholder="Full name" required /><input name="phone" placeholder="Phone (M-Pesa / WhatsApp)" required pattern="[0-9+ ]{9,15}" />
      <input name="email" type="email" placeholder="Email (optional)" /><input name="town" placeholder="Town / Estate" required />
      <textarea name="address" placeholder="Delivery address / landmark" required rows={3} />
      {note && <p className="muted sm">Your note: {note}</p>}
      <select name="payment" defaultValue="cod"><option value="cod">Pay on delivery (cash / M-Pesa)</option></select>
      {err && <p style={{ color: "#c9001b" }}>{err}</p>}
      <button className="btn" disabled={busy}>{busy ? "Placing order..." : `Place order · ${money(total)}`}</button>
    </form>
    <div><h3>Order summary</h3><table className="tbl"><tbody>{lines.map(l => <tr key={l.key}><td>{l.title}{l.variant ? ` (${l.variant})` : ""} &times; {l.qty}</td><td>{money(l.price * l.qty)}</td></tr>)}
      <tr><td>Delivery</td><td>{money(site.deliveryFee)}</td></tr><tr><td><b>Total</b></td><td><b>{money(total)}</b></td></tr></tbody></table></div>
  </div>);
}
