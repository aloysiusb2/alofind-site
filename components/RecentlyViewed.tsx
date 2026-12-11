"use client";
// Recently viewed: a small snapshot of the last products seen in this browser (no account needed).
import { useEffect, useState } from "react";
import type { Lean } from "@/lib/store";
import { Rail } from "./ProductCard";
const KEY = "alofind-recent";
export function RecentlyViewed({ current }: { current: Lean }) {
  const [items, setItems] = useState<Lean[]>([]);
  useEffect(() => {
    let list: Lean[] = [];
    try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch {}
    setItems(list.filter(x => x && x.handle !== current.handle).slice(0, 10));
    try { localStorage.setItem(KEY, JSON.stringify([current, ...list.filter(x => x && x.handle !== current.handle)].slice(0, 12))); } catch {}
  }, [current.handle]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!items.length) return null;
  return <section className="sec"><div className="sh"><h2>Recently viewed</h2></div><Rail items={items} label="Recently viewed" /></section>;
}
