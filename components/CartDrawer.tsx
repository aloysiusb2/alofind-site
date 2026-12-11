"use client";
// Slide-out cart: quantities, remove, subtotal, order note, checkout, and a few add-on suggestions.
import Link from "next/link";
import { useRef } from "react";
import { useCart } from "./Cart";
import { IconClose, IconTruck, Img, useOverlay } from "./ui";
import { site } from "@/data/site";
import type { Lean } from "@/lib/store";
import { MAX_QTY } from "@/lib/pricing";
import { QuickAdd } from "./ProductCard";

const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
export const PROBLEM: Record<string, string> = { unknown_product: "No longer sold. Please remove it.", unknown_variant: "This option is no longer available. Please remove it.", unavailable: "Currently unavailable. Please remove it.", invalid_quantity: `Quantity must be 1 to ${MAX_QTY}.`, duplicate: "Listed twice. Please remove one." };

export function CartDrawer({ suggestions }: { suggestions: Lean[] }) {
  const { lines, setQty, remove, subtotal, count, open, setOpen, note, setNote, lastAdded, server, problemFor } = useCart();
  const delivery = server.quote ? server.quote.delivery : site.deliveryFee; const total = server.quote ? server.quote.total : subtotal + delivery;
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useOverlay(open, close, panel);
  const inCart = new Set(lines.map(l => l.handle));
  const sugg = suggestions.filter(s => !inCart.has(s.handle)).slice(0, 3);
  return (
    <div className={"drawer-wrap" + (open ? " on" : "")} aria-hidden={!open}>
      <div className="backdrop" onClick={close} />
      <div ref={panel} className="drawer right cartd" role="dialog" aria-modal="true" aria-label="Cart">
        <div className="dh"><b>Your cart{count ? ` (${count})` : ""}</b><button className="hbtn" aria-label="Close cart" onClick={close} data-autofocus><IconClose /></button></div>
        <div aria-live="polite" className="sr">{lastAdded ? "Added to cart" : ""}</div>
        {lines.length === 0 ? (
          <div className="cempty"><p>Your cart is empty.</p><Link className="btn" href="/collections/all" onClick={close}>Start shopping</Link></div>
        ) : (
          <>
            <div className="cnote"><IconTruck size={18} />Delivery across Kenya: flat {money(site.deliveryFee)}, pay on delivery.</div>
            <ul className="clines">
              {lines.map(l => (
                <li key={l.key} className={lastAdded === l.key ? "just" : ""}>
                  <Link href={`/products/${l.handle}`} className="cim" onClick={close}><Img src={l.image} alt={l.title} sizes="80px" max={320} /></Link>
                  <div className="cbd">
                    <Link href={`/products/${l.handle}`} onClick={close} className="ct">{l.title}</Link>
                    {l.variant && <span className="muted sm">{l.variant}</span>}
                    <span className="sm">{money(l.price)}</span>
                    {problemFor(l.key) && <span className="cbad" role="alert">{PROBLEM[problemFor(l.key)!]}</span>}
                    <div className="crow">
                      <div className="qty" role="group" aria-label={`Quantity for ${l.title}`}>
                        <button aria-label="Decrease quantity" onClick={() => setQty(l.key, l.qty - 1)}>−</button>
                        <span aria-live="polite">{l.qty}</span>
                        <button aria-label="Increase quantity" onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= MAX_QTY}>+</button>
                      </div>
                      <button className="linkbtn" onClick={() => remove(l.key)} aria-label={`Remove ${l.title}`}>Remove</button>
                    </div>
                  </div>
                  <b className="clt">{money(l.price * l.qty)}</b>
                </li>
              ))}
            </ul>
            {sugg.length > 0 && <div className="csugg"><p className="mh">You may also need</p>{sugg.map(s => (
              <div key={s.handle} className="srow"><Link href={`/products/${s.handle}`} onClick={close} className="sim"><Img src={s.image} alt={s.title} sizes="80px" max={320} /></Link>
                <div><Link href={`/products/${s.handle}`} onClick={close} className="st">{s.title}</Link><span className="sm"><b>{money(s.price)}</b></span></div>
                <QuickAdd p={s} small openDrawer={false} /></div>))}</div>}
            <div className="cfoot">
              <label className="sm" htmlFor="cart-note">Order note (optional)</label>
              <textarea id="cart-note" rows={2} value={note} maxLength={300} onChange={e => setNote(e.target.value)} placeholder="Colour preference, delivery time…" />
              <div className="csub"><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <p className="muted sm">Delivery {money(delivery)} is added at checkout.</p>
              {server.error && <p className="cbad" role="alert">{server.error}</p>}
              {server.error ? <span className="btn full" aria-disabled="true">Checkout</span>
                : <Link className={"btn full" + (server.loading ? " busy" : "")} href="/checkout" onClick={close}>Checkout · {money(total)}</Link>}
              <Link className="linkbtn center" href="/cart" onClick={close}>View full cart</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
