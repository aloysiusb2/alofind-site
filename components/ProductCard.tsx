"use client";
// Product card used everywhere (grids, rails, upsells, cart suggestions). Works from the slim product (Lean).
// Single-option products are added straight to the cart; products with options go to the product page to choose.
import Link from "next/link";
import { useState } from "react";
import type { Lean } from "@/lib/store";
import { useCart } from "./Cart";
import { Img, sized, srcSetFor } from "./ui";
const CARD_SIZES = "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 280px";

const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
const pct = (p: number, c?: number) => (c && c > p ? Math.round((1 - p / c) * 100) : 0);
const SW: Record<string, string> = { black: "#111", white: "#fff", grey: "#8a8d93", gray: "#8a8d93", silver: "#c7c9cc", gold: "#d4af37", blue: "#2f6fd6", navy: "#1f2a55", "navy blue": "#1f2a55", red: "#c9001b", green: "#2e8b57", pink: "#f4a6c1", purple: "#7d4fb3", orange: "#f28c28", yellow: "#f5d142", brown: "#7b4a2a", beige: "#e7d8b9", clear: "#eef3f7", transparent: "#eef3f7", graphite: "#4a4a4f", midnight: "#1d2330", starlight: "#f1e9dc", titanium: "#9b9893", "rose gold": "#e7b3a6", "space grey": "#5f6166", "space gray": "#5f6166", lavender: "#c7b8e8", mint: "#a9e5cc", cream: "#f4ecd8", teal: "#1f9e9a", violet: "#8f5bd6", maroon: "#6b1f2a" };
export const swatch = (c: string) => SW[c.trim().toLowerCase()] || "#ccc";

export function QuickAdd({ p, small, openDrawer = true }: { p: Lean; small?: boolean; openDrawer?: boolean }) {
  const { add } = useCart(); const [st, setSt] = useState<"idle" | "busy" | "done">("idle");
  if (!p.firstVariant) return <Link href={`/products/${p.handle}`} className={"qa" + (small ? " sm" : "")} aria-label={`Choose options for ${p.title}`}>{small ? "Options" : "Choose options"}</Link>;
  const v = p.firstVariant;
  return (
    <button className={"qa" + (small ? " sm" : "") + (st === "done" ? " ok" : "")} disabled={st === "busy"} aria-label={`Add ${p.title} to cart`}
      onClick={e => { e.preventDefault(); e.stopPropagation(); setSt("busy"); add({ key: p.handle + "::" + (v.title || ""), variant: v.title || undefined, handle: p.handle, title: p.title, price: v.price, image: p.image }, 1, openDrawer); setSt("done"); setTimeout(() => setSt("idle"), 1600); }}>
      {st === "busy" ? "Adding…" : st === "done" ? "Added ✓" : small ? "Add" : "Add to cart"}
    </button>
  );
}

export function ProductCard({ p, list, priority }: { p: Lean; list?: boolean; priority?: boolean }) {
  const off = pct(p.price, p.compareAt);
  return (
    <div className={"card" + (list ? " list" : "")}>
      <Link href={`/products/${p.handle}`} className="im" aria-label={p.title} tabIndex={-1}>
        <Img src={p.image} alt={p.title} className="i1" eager={priority} sizes={CARD_SIZES} />
        {p.image2 && <img src={sized(p.image2, 640)} srcSet={srcSetFor(p.image2, 960)} sizes={CARD_SIZES} alt="" className="i2" loading="lazy" aria-hidden="true" onError={e => { e.currentTarget.remove(); }} />}
        {off > 0 && <span className="badge">-{off}%</span>}
      </Link>
      <div className="bd">
        <span className="vendor">{p.brand}</span>
        <h3><Link href={`/products/${p.handle}`}>{p.title}</Link></h3>
        <div className="prices">
          <span className={"pr" + (off ? " sale" : "")}>{p.maxPrice > p.price ? "From " : ""}{money(p.price)}</span>
          {off > 0 && <s className="was">{money(p.compareAt!)}</s>}
        </div>
        {p.colours.length > 1 && <div className="sws" aria-label={`${p.colours.length} colours`}>
          {p.colours.slice(0, 5).map(c => <span key={c} className="sw" title={c} style={{ background: swatch(c) }} />)}
          {p.colours.length > 5 && <span className="more">+{p.colours.length - 5}</span>}
        </div>}
        <span className="avail">Available · delivery across Kenya</span>
        <QuickAdd p={p} />
      </div>
    </div>
  );
}

export function Grid({ items, list }: { items: Lean[]; list?: boolean }) {
  if (!items.length) return <div className="empty">No products here yet.</div>;
  return <div className={"grid" + (list ? " listv" : "")}>{items.map((p, i) => <ProductCard key={p.handle} p={p} list={list} priority={i < 4} />)}</div>;
}
export function Rail({ items, label }: { items: Lean[]; label?: string }) {
  if (!items.length) return null;
  return <div className="rail" role="list" aria-label={label}>{items.map(p => <div role="listitem" key={p.handle}><ProductCard p={p} /></div>)}</div>;
}
