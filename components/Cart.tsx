"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type Line = { key: string; variant?: string; handle: string; title: string; price: number; image?: string; qty: number };
type Ctx = { lines: Line[]; add: (l: Omit<Line, "qty">, q?: number) => void; setQty: (h: string, q: number) => void; clear: () => void; count: number; subtotal: number };
const C = createContext<Ctx | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  useEffect(() => { try { const s = localStorage.getItem("alofind-cart"); if (s) setLines(JSON.parse(s)); } catch {} }, []);
  const save = (l: Line[]) => { setLines(l); try { localStorage.setItem("alofind-cart", JSON.stringify(l)); } catch {} };
  const add: Ctx["add"] = (l, q = 1) => { const ex = lines.find(x => x.key === l.key); save(ex ? lines.map(x => x.key === l.key ? { ...x, qty: x.qty + q } : x) : [...lines, { ...l, qty: q }]); };
  const setQty = (h: string, q: number) => save(q <= 0 ? lines.filter(x => x.key !== h) : lines.map(x => x.key === h ? { ...x, qty: q } : x));
  const clear = () => save([]);
  const count = lines.reduce((a, b) => a + b.qty, 0);
  const subtotal = lines.reduce((a, b) => a + b.qty * b.price, 0);
  return <C.Provider value={{ lines, add, setQty, clear, count, subtotal }}>{children}</C.Provider>;
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider missing"); return c; };
