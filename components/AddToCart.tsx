"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/data/site";
import { useCart } from "./Cart";
import { money } from "@/lib/catalogue";
export function AddToCart({ p }: { p: Product }) {
  const vs = p.variants && p.variants.length > 1 ? p.variants : null;
  const { add } = useCart(); const [q, setQ] = useState(1); const r = useRouter(); const [done, setDone] = useState(false);
  const [vi, setVi] = useState(0); const v = vs ? vs[vi] : null; const price = v ? v.price : p.price;
  const line = { key: p.handle + "::" + (v?.title || ""), variant: v?.title, handle: p.handle, title: p.title, price, image: p.image };
  return (
    <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
      {vs && <select value={vi} onChange={e => setVi(Number(e.target.value))} style={{ padding: 10, borderRadius: 8 }}>{vs.map((x, i) => <option key={i} value={i}>{x.title} - {money(x.price)}</option>)}</select>}
      <div><b style={{ fontSize: 22 }}>{money(price)}</b></div>
      <div className="qty"><button onClick={() => setQ(Math.max(1, q - 1))}>-</button><span>{q}</span><button onClick={() => setQ(q + 1)}>+</button></div>
      <button className="btn sec2" onClick={() => { add(line, q); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? "Added" : "Add to cart"}</button>
      <button className="btn" onClick={() => { add(line, q); r.push("/checkout"); }}>Buy it now</button>
    </div>
  );
}
