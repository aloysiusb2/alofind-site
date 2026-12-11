"use client";
import Link from "next/link";
import { useCart } from "@/components/Cart";
import { money } from "@/lib/catalogue";
import { site } from "@/data/site";
import { Img } from "@/components/ui";
import { PROBLEM } from "@/components/CartDrawer";
import { MAX_QTY } from "@/lib/pricing";
export default function CartPage() {
  const { lines, setQty, remove, subtotal, note, setNote, ready, server, problemFor } = useCart();
  const delivery = server.quote ? server.quote.delivery : site.deliveryFee;
  if (!ready) return <div className="page" style={{ padding: "40px 0" }}><p className="muted">Loading your cart…</p></div>;
  if (!lines.length) return <div className="page" style={{ padding: "40px 0" }}><h1>Your cart is empty</h1><Link className="btn" href="/collections/all">Continue shopping</Link></div>;
  return (<div className="page cartpage"><h1>Your cart</h1>
    <table className="tbl"><thead><tr><th>Product</th><th>Quantity</th><th>Total</th></tr></thead><tbody>
      {lines.map(l => <tr key={l.key}><td><div className="cprod"><span className="cim"><Img src={l.image} alt={l.title} sizes="80px" max={320} /></span><div><Link href={`/products/${l.handle}`}>{l.title}</Link>{l.variant && <div className="muted sm">{l.variant}</div>}<div className="sm">{money(l.price)}</div>{problemFor(l.key) && <div className="cbad" role="alert">{PROBLEM[problemFor(l.key)!]}</div>}</div></div></td>
        <td><div className="qty" role="group" aria-label={`Quantity for ${l.title}`}><button aria-label="Decrease quantity" onClick={() => setQty(l.key, l.qty - 1)}>−</button><span>{l.qty}</span><button aria-label="Increase quantity" onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= MAX_QTY}>+</button></div>
          <button className="linkbtn" onClick={() => remove(l.key)}>Remove</button></td>
        <td><b>{money(l.price * l.qty)}</b></td></tr>)}</tbody></table>
    <div className="cartsum">
      <label htmlFor="cnote" className="sm">Order note (optional)</label><textarea id="cnote" rows={3} value={note} maxLength={300} onChange={e => setNote(e.target.value)} placeholder="Colour preference, delivery time…" />
      <p className="csub"><span>Subtotal</span><b>{money(subtotal)}</b></p>
      <p className="muted sm">Delivery {money(delivery)} is added at checkout. Pay on delivery.</p>
      {server.error && <p className="cbad" role="alert">{server.error}</p>}
      {server.error ? <span className="btn full" aria-disabled="true">Checkout</span> : <Link className="btn full" href="/checkout">Checkout</Link>}
    </div></div>);
}
