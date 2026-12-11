"use client";
// Cart state, saved in this browser (same storage key as before, so existing carts are kept).
// Prices shown in the cart come from the server (/api/cart/quote), the same calculation the order
// endpoint uses. The prices stored in the browser are only a first guess until the quote arrives.
import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { MAX_QTY, type Quote, type LineProblem } from "@/lib/pricing";
export type Line = { key: string; variant?: string; handle: string; title: string; price: number; image?: string; qty: number };
export type CartQuote = { quote: Quote | null; error: string; problems: LineProblem[]; loading: boolean };
type Ctx = {
  lines: Line[]; add: (l: Omit<Line, "qty">, q?: number, openDrawer?: boolean) => void; setQty: (h: string, q: number) => void; remove: (h: string) => void;
  clear: () => void; count: number; subtotal: number; ready: boolean;
  open: boolean; setOpen: (o: boolean) => void; note: string; setNote: (n: string) => void; lastAdded: string | null;
  server: CartQuote; refreshQuote: () => Promise<Quote | null>; applyQuote: (q: Quote) => void; problemFor: (key: string) => LineProblem["reason"] | undefined;
};
const C = createContext<Ctx | null>(null);
const clampQty = (q: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(q) || 1));
const body = (lines: Line[]) => JSON.stringify({ lines: lines.map(l => ({ handle: l.handle, variant: l.variant, qty: l.qty })) });

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]); const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false); const [note, setNoteS] = useState(""); const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [server, setServer] = useState<CartQuote>({ quote: null, error: "", problems: [], loading: false });
  const seq = useRef(0);
  useEffect(() => {
    try {
      const s = localStorage.getItem("alofind-cart");
      if (s) { const l = JSON.parse(s); if (Array.isArray(l)) setLines(l.filter(x => x && typeof x.handle === "string").map(x => ({ ...x, qty: clampQty(Number(x.qty)) }))); }
      setNoteS(localStorage.getItem("alofind-cart-note") || "");
    } catch {}
    setReady(true);
  }, []);
  const persist = (l: Line[]) => { try { localStorage.setItem("alofind-cart", JSON.stringify(l)); } catch {} };
  const save = useCallback((l: Line[]) => { setLines(l); persist(l); }, []);

  // Take the server's prices into the stored cart so every screen shows the same numbers.
  const applyQuote = useCallback((q: Quote) => {
    setLines(cur => {
      let changed = false;
      const next = cur.map(l => { const s = q.lines.find(x => x.handle === l.handle && (x.variant === l.variant || (!l.variant && q.lines.filter(y => y.handle === l.handle).length === 1)));
        if (s && (s.unitPrice !== l.price || s.title !== l.title)) { changed = true; return { ...l, price: s.unitPrice, title: s.title }; } return l; });
      if (changed) persist(next);
      return changed ? next : cur;
    });
    setServer({ quote: q, error: "", problems: [], loading: false });
  }, []);

  const fetchQuote = useCallback(async (l: Line[]): Promise<Quote | null> => {
    const n = ++seq.current;
    if (!l.length) { setServer({ quote: null, error: "", problems: [], loading: false }); return null; }
    setServer(s => ({ ...s, loading: true }));
    try {
      const r = await fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: body(l) });
      const j = await r.json().catch(() => ({}));
      if (n !== seq.current) return null; // a newer request is on its way
      if (r.ok && j.quote) { applyQuote(j.quote); return j.quote; }
      setServer({ quote: null, error: j.error || "Could not check prices. Please try again.", problems: j.problems || [], loading: false }); return null;
    } catch {
      if (n === seq.current) setServer({ quote: null, error: "Could not check prices. Check your connection and try again.", problems: [], loading: false });
      return null;
    }
  }, [applyQuote]);

  // Re-price whenever what's in the cart (items or quantities) changes.
  const sig = lines.map(l => `${l.handle}|${l.variant ?? ""}|${l.qty}`).join(",");
  const latest = useRef(lines); latest.current = lines;
  useEffect(() => { if (!ready) return; const t = setTimeout(() => { fetchQuote(latest.current); }, 250); return () => clearTimeout(t); }, [sig, ready, fetchQuote]);
  const refreshQuote = useCallback(() => fetchQuote(latest.current), [fetchQuote]);

  const add: Ctx["add"] = (l, q = 1, openDrawer = true) => {
    setLines(cur => {
      const ex = cur.find(x => x.key === l.key);
      const next = ex ? cur.map(x => x.key === l.key ? { ...x, qty: clampQty(x.qty + q) } : x) : [...cur, { ...l, qty: clampQty(q) }];
      persist(next);
      return next;
    });
    setLastAdded(l.key); setTimeout(() => setLastAdded(k => (k === l.key ? null : k)), 2500);
    if (openDrawer) setOpen(true);
  };
  const setQty = (h: string, q: number) => save(q <= 0 ? lines.filter(x => x.key !== h) : lines.map(x => x.key === h ? { ...x, qty: clampQty(q) } : x));
  const remove = (h: string) => save(lines.filter(x => x.key !== h));
  const clear = () => { save([]); setNote(""); };
  const setNote = (n: string) => { setNoteS(n); try { localStorage.setItem("alofind-cart-note", n); } catch {} };
  const problemFor = (key: string) => { const i = lines.findIndex(l => l.key === key); return server.problems.find(p => p.index === i)?.reason; };
  const count = lines.reduce((a, b) => a + b.qty, 0);
  const subtotal = server.quote ? server.quote.subtotal : lines.reduce((a, b) => a + b.qty * b.price, 0);
  return <C.Provider value={{ lines, add, setQty, remove, clear, count, subtotal, ready, open, setOpen, note, setNote, lastAdded, server, refreshQuote, applyQuote, problemFor }}>{children}</C.Provider>;
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider missing"); return c; };
