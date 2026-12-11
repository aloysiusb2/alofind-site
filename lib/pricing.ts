// Server-side pricing. The ONLY place order money is calculated.
// The browser may send handle, variant and quantity; every price, the delivery fee and the total
// come from the catalogue here. Prices the browser sends are only compared, never used.

export const MAX_QTY = 20;        // per line; bigger orders go through WhatsApp
export const MAX_LINES = 30;
export const MAX_ITEMS = 60;      // across the whole cart

type Variant = { id?: string | number; title: string; price: number };
type Product = { handle: string; title: string; price: number; image?: string; variants?: Variant[] };

export type CartInput = { handle?: unknown; variant?: unknown; qty?: unknown; price?: unknown }[];
export type QuotedLine = { key: string; handle: string; title: string; variant: string; unitPrice: number; qty: number; lineTotal: number; image?: string };
export type Quote = { lines: QuotedLine[]; subtotal: number; discount: number; delivery: number; tax: number; total: number; currency: "KES" };
export type LineProblem = { index: number; handle: string; reason: "unknown_product" | "unknown_variant" | "invalid_quantity" | "unavailable" | "duplicate" };
export type QuoteResult = { ok: true; quote: Quote } | { ok: false; status: 400; error: string; problems: LineProblem[] };

/** A quantity must be a whole number from 1 to MAX_QTY. "2", 2.5, -1, 0, 1e9, "abc", null → rejected. */
export function parseQty(q: unknown): number | null {
  if (typeof q !== "number" || !Number.isInteger(q) || q < 1 || q > MAX_QTY) return null;
  return q;
}

export function makePricer(catalogue: Product[], deliveryFee: number) {
  const byHandle = new Map(catalogue.map(p => [p.handle, p]));
  const purchasable = (price: unknown) => typeof price === "number" && Number.isFinite(price) && price > 0;

  function findVariant(p: Product, v: unknown): Variant | undefined {
    const vs = p.variants || [];
    if (v === undefined || v === null || v === "") return vs.length === 1 ? vs[0] : undefined; // single-option product
    if (typeof v !== "string") return undefined;
    return vs.find(x => x.title === v);
  }

  function quote(input: unknown): QuoteResult {
    if (!Array.isArray(input) || input.length === 0) return { ok: false, status: 400, error: "Your cart is empty.", problems: [] };
    if (input.length > MAX_LINES) return { ok: false, status: 400, error: `Too many different items (max ${MAX_LINES}). Please WhatsApp us for bulk orders.`, problems: [] };
    const problems: LineProblem[] = []; const lines: QuotedLine[] = []; const seen = new Set<string>();
    input.forEach((raw: any, index) => {
      const handle = typeof raw?.handle === "string" ? raw.handle : "";
      const p = handle ? byHandle.get(handle) : undefined;
      if (!p) { problems.push({ index, handle, reason: "unknown_product" }); return; }
      const v = findVariant(p, raw?.variant);
      if (!v) { problems.push({ index, handle, reason: "unknown_variant" }); return; }
      if (!purchasable(v.price)) { problems.push({ index, handle, reason: "unavailable" }); return; }
      const qty = parseQty(raw?.qty);
      if (qty === null) { problems.push({ index, handle, reason: "invalid_quantity" }); return; }
      const key = p.handle + "::" + v.title;
      if (seen.has(key)) { problems.push({ index, handle, reason: "duplicate" }); return; }
      seen.add(key);
      lines.push({ key, handle: p.handle, title: p.title, variant: v.title, unitPrice: v.price, qty, lineTotal: v.price * qty, image: p.image });
    });
    if (problems.length) return { ok: false, status: 400, error: "Some items in your cart are not valid. Please review your cart.", problems };
    const items = lines.reduce((s, l) => s + l.qty, 0);
    if (items > MAX_ITEMS) return { ok: false, status: 400, error: `Too many items (max ${MAX_ITEMS}). Please WhatsApp us for bulk orders.`, problems: [] };
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const discount = 0;   // no discount codes exist; anything the browser sends is ignored
    const tax = 0;        // catalogue prices already include VAT
    const delivery = deliveryFee;
    return { ok: true, quote: { lines, subtotal, discount, delivery, tax, total: subtotal - discount + delivery + tax, currency: "KES" } };
  }

  /** Compare what the customer was shown with the server quote. Returns a list of differences (empty = matches). */
  function differences(input: CartInput, q: Quote, expectedTotal: unknown): string[] {
    const out: string[] = [];
    input.forEach((raw, i) => {
      const l = q.lines[i];
      if (l && raw && raw.price !== undefined && raw.price !== l.unitPrice) out.push(`${l.title}${l.variant !== "Default" ? ` (${l.variant})` : ""} is now KSh ${l.unitPrice.toLocaleString("en-KE")}`);
    });
    if (expectedTotal !== q.total) out.push(`Order total is KSh ${q.total.toLocaleString("en-KE")}`);
    return out;
  }

  return { quote, differences };
}
