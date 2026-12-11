"use client";
// Cart state, saved in this browser (same storage key as before, so existing carts are kept).
// Adds: a slide-out drawer (open/close), remove, a note for the order, and "just added" feedback.
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
export type Line = { key: string; variant?: string; handle: string; title: string; price: number; image?: string; qty: number };
type Ctx = {
  lines: Line[]; add: (l: Omit<Line, "qty">, q?: number, openDrawer?: boolean) => void; setQty: (h: string, q: number) => void; remove: (h: string) => void;
  clear: () => void; count: number; subtotal: number; ready: boolean;
  open: boolean; setOpen: (o: boolean) => void; note: string; setNote: (n: string) => void; lastAdded: string | null;
};
const C = createContext<Ctx | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]); const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false); const [note, setNoteS] = useState(""); const [lastAdded, setLastAdded] = useState<string | null>(null);
  useEffect(() => {
    try { const s = localStorage.getItem("alofind-cart"); if (s) setLines(JSON.parse(s)); setNoteS(localStorage.getItem("alofind-cart-note") || ""); } catch {}
    setReady(true);
  }, []);
  const save = useCallback((l: Line[]) => { setLines(l); try { localStorage.setItem("alofind-cart", JSON.stringify(l)); } catch {} }, []);
  const add: Ctx["add"] = (l, q = 1, openDrawer = true) => {
    setLines(cur => {
      const ex = cur.find(x => x.key === l.key);
      const next = ex ? cur.map(x => x.key === l.key ? { ...x, qty: Math.min(99, x.qty + q) } : x) : [...cur, { ...l, qty: Math.min(99, q) }];
      try { localStorage.setItem("alofind-cart", JSON.stringify(next)); } catch {}
      return next;
    });
    setLastAdded(l.key); setTimeout(() => setLastAdded(k => (k === l.key ? null : k)), 2500);
    if (openDrawer) setOpen(true);
  };
  const setQty = (h: string, q: number) => save(q <= 0 ? lines.filter(x => x.key !== h) : lines.map(x => x.key === h ? { ...x, qty: Math.min(99, q) } : x));
  const remove = (h: string) => save(lines.filter(x => x.key !== h));
  const clear = () => { save([]); setNote(""); };
  const setNote = (n: string) => { setNoteS(n); try { localStorage.setItem("alofind-cart-note", n); } catch {} };
  const count = lines.reduce((a, b) => a + b.qty, 0);
  const subtotal = lines.reduce((a, b) => a + b.qty * b.price, 0);
  return <C.Provider value={{ lines, add, setQty, remove, clear, count, subtotal, ready, open, setOpen, note, setNote, lastAdded }}>{children}</C.Provider>;
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider missing"); return c; };
