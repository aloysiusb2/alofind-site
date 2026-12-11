"use client";
// Checkout shows the server's prices (same calculation as the order endpoint) and sends only
// handle/variant/quantity plus what the customer was shown. The server re-prices everything and
// refuses the order if anything changed, returning the new prices.
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/Cart";
import { PROBLEM } from "@/components/CartDrawer";
import { money } from "@/lib/catalogue";
export default function Checkout() {
  const { lines, clear, note, ready, server, refreshQuote, applyQuote, problemFor } = useCart(); const r = useRouter();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [changes, setChanges] = useState<string[]>([]);
  if (!ready) return <div className="page" style={{ padding: 40 }}><p className="muted">Loading your cart…</p></div>;
  if (!lines.length) return <div className="page" style={{ padding: 40 }}><h2>Your cart is empty</h2></div>;
  const q = server.quote;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setChanges([]);
    const form = e.currentTarget; setBusy(true);
    const shown = q || await refreshQuote();
    if (!shown) { setBusy(false); setErr("We couldn't confirm your cart prices. Please check your cart and try again."); return; }
    const f = Object.fromEntries(new FormData(form).entries());
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      customer: f, note, expectedTotal: shown.total,
      lines: shown.lines.map(l => ({ handle: l.handle, variant: l.variant, qty: l.qty, price: l.unitPrice })) }) }).catch(() => null);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) {
      if (res?.status === 409 && j.quote) { applyQuote(j.quote); setChanges(j.changes || []); }
      else if (res?.status === 400 && j.problems?.length) refreshQuote();
      setErr(j.error || "Could not place order. Please try again or WhatsApp us."); setBusy(false); return;
    }
    clear(); r.push(`/thank-you?o=${encodeURIComponent(j.id)}`);
  }
  return (<div className="page" style={{ padding: "24px 0", display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
    <form className="co" onSubmit={submit}><h2>Checkout</h2>
      <input name="name" placeholder="Full name" required /><input name="phone" placeholder="Phone (M-Pesa / WhatsApp)" required pattern="[0-9+ ]{9,15}" />
      <input name="email" type="email" placeholder="Email (optional)" /><input name="town" placeholder="Town / Estate" required />
      <textarea name="address" placeholder="Delivery address / landmark" required rows={3} />
      {note && <p className="muted sm">Your note: {note}</p>}
      <select name="payment" defaultValue="cod"><option value="cod">Pay on delivery (cash / M-Pesa)</option></select>
      {err && <div className="cbad" role="alert"><b>{err}</b>{changes.length > 0 && <ul>{changes.map(c => <li key={c}>{c}</li>)}</ul>}</div>}
      {server.error && !err && <p className="cbad" role="alert">{server.error} <Link href="/cart">Review cart</Link></p>}
      <button className="btn" disabled={busy || !q || !!server.error || server.loading}>{busy ? "Placing order..." : q ? `Place order · ${money(q.total)}` : "Checking prices…"}</button>
    </form>
    <div><h3>Order summary</h3><table className="tbl"><tbody>
      {lines.map(l => { const s = q?.lines.find(x => x.handle === l.handle && (x.variant === l.variant || !l.variant)); return <tr key={l.key}>
        <td>{l.title}{l.variant && l.variant !== "Default" ? ` (${l.variant})` : ""} &times; {l.qty}{problemFor(l.key) && <span className="cbad">{PROBLEM[problemFor(l.key)!]}</span>}</td>
        <td>{s ? money(s.lineTotal) : "…"}</td></tr>; })}
      <tr><td>Delivery</td><td>{q ? money(q.delivery) : "…"}</td></tr>
      <tr><td><b>Total</b></td><td><b>{q ? money(q.total) : "…"}</b></td></tr></tbody></table></div>
  </div>);
}
