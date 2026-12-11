// Store helpers shared by the server pages: brand names, variant options, filter facets and the slim
// product shape sent to the browser (the full catalogue is 1.8 MB, so it never goes to the client).
import { Product } from "@/data/site";
import { catalogue } from "@/lib/catalogue";

/** One brand name for the vendor spellings in the catalogue (Alofind, ALOFIND, Alofind Computers…). */
export function brandOf(p: Pick<Product, "vendor">): string {
  const v = (p.vendor || "").trim();
  if (!v || /^generic$/i.test(v)) return "Other";
  if (/^alofind/i.test(v)) return "Alofind";
  if (/^oraimo/i.test(v)) return "Oraimo";
  return v;
}

export const COLLECTION_TITLES: Record<string, string> = {
  "all": "All Products", "phones": "Smart Phones", "iphone-boxed": "iPhone (Boxed)", "apple-products": "Apple Products",
  "all-laptops": "Laptops", "business-laptops-kenya": "Business Laptops", "student-laptops": "Budget Laptops",
  "2-in-1-touch-laptops": "2-in-1 & Touch Laptops", "gaming-laptops": "Gaming Laptops", "macbooks": "MacBooks",
  "hp-laptops": "HP Laptops", "lenovo-laptops": "Lenovo Laptops", "dell-laptops": "Dell Laptops", "computers": "Computers & Desktops",
  "headphones-earbuds": "Headphones & Earbuds", "earbuds": "Earbuds", "headphones": "Headphones", "speakers": "Speakers",
  "gaming-consoles": "Gaming", "accessories": "Accessories", "powerbanks-and-chargers": "Powerbanks & Chargers",
  "powerbanks": "Powerbanks", "chargers": "Chargers & Cables", "phone-covers": "Phone Covers", "fitness-trackers": "Smartwatches & Fitness",
  "printers": "Printers & Office", "health-products": "Health Products", "forever-living": "Forever Living Products",
};
export const collectionTitle = (h: string) => COLLECTION_TITLES[h] || h.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());

/** Feature filters, from tags that really are in the data (nothing invented). */
export const FEATURES: [string, RegExp][] = [
  ["Brand new", /^brand new$/i], ["Ex-UK", /^ex-?uk$/i], ["Boxed", /^boxed$/i], ["Refurbished", /refurb/i],
  ["Core i3", /^(core )?i3$/i], ["Core i5", /^(core )?i5$/i], ["Core i7", /^(core )?i7$/i], ["Core i9", /^(core )?i9$/i], ["AMD Ryzen", /ryzen/i],
  ["Touchscreen", /^touch ?screen$/i], ["2-in-1", /^2-in-1$/i], ["USB-C", /^usb-?c$/i], ["MagSafe", /^magsafe$/i],
  ["Wireless", /^wireless/i], ["1 year warranty", /1 year warranty/i],
];
export const featuresOf = (tags: string[] = []) => FEATURES.filter(([, re]) => tags.some(t => re.test(t.trim()))).map(([n]) => n);

const COLOURS = ["black", "white", "grey", "gray", "silver", "gold", "blue", "navy", "navy blue", "red", "green", "pink", "purple", "orange", "yellow",
  "brown", "beige", "clear", "transparent", "graphite", "midnight", "starlight", "titanium", "natural titanium", "desert titanium", "rose gold",
  "space grey", "space gray", "lavender", "mint", "cream", "teal", "violet", "dark green", "light blue", "sierra blue", "deep purple", "maroon"];
export const SWATCH: Record<string, string> = {
  black: "#111", white: "#fff", grey: "#8a8d93", gray: "#8a8d93", silver: "#c7c9cc", gold: "#d4af37", blue: "#2f6fd6", navy: "#1f2a55", "navy blue": "#1f2a55",
  red: "#c9001b", green: "#2e8b57", pink: "#f4a6c1", purple: "#7d4fb3", orange: "#f28c28", yellow: "#f5d142", brown: "#7b4a2a", beige: "#e7d8b9",
  clear: "#eef3f7", transparent: "#eef3f7", graphite: "#4a4a4f", midnight: "#1d2330", starlight: "#f1e9dc", titanium: "#9b9893", "natural titanium": "#b8b2a7",
  "desert titanium": "#c8a98a", "rose gold": "#e7b3a6", "space grey": "#5f6166", "space gray": "#5f6166", lavender: "#c7b8e8", mint: "#a9e5cc", cream: "#f4ecd8",
  teal: "#1f9e9a", violet: "#8f5bd6", "dark green": "#1e5c3a", "light blue": "#9cc8f0", "sierra blue": "#a7c1d9", "deep purple": "#4b2c6b", maroon: "#6b1f2a",
};
export const isColour = (v: string) => COLOURS.includes(v.trim().toLowerCase());

export type Option = { name: string; values: string[] };
export type Variant = { id: string; title: string; price: number; image?: string; values: string[] };
/** Splits variant titles like "Samsung S22 Ultra / Black" into options (Model, Colour, Storage…). */
export function optionsOf(p: Product): { options: Option[]; variants: Variant[] } {
  const raw = p.variants && p.variants.length ? p.variants : [{ id: p.handle + "-0", title: "", price: p.price }];
  const parts = raw.map(v => (v.title || "").split(" / ").map(s => s.trim()));
  const n = Math.max(...parts.map(x => x.length));
  if (raw.length < 2 || n === 0 || parts.some(x => x.length !== n)) {
    const variants = raw.map((v, i) => ({ id: v.id, title: v.title, price: v.price, image: (v as { image?: string }).image, values: raw.length > 1 ? [v.title || `Option ${i + 1}`] : [] }));
    return { options: raw.length > 1 ? [{ name: "Option", values: variants.map(v => v.values[0]) }] : [], variants };
  }
  const options: Option[] = [];
  for (let i = 0; i < n; i++) {
    const values = [...new Set(parts.map(x => x[i]))];
    const name = values.every(isColour) ? "Colour" : values.every(v => /\b\d+\s?(gb|tb)\b/i.test(v)) ? "Storage"
      : values.every(v => /\b(iphone|samsung|galaxy|pixel|redmi|tecno|infinix|xiaomi|oppo|vivo|huawei|honor|note|ultra|pro|max|plus)\b/i.test(v)) ? "Model"
      : n === 1 ? "Option" : `Option ${i + 1}`;
    options.push({ name, values });
  }
  return { options, variants: raw.map((v, i) => ({ id: v.id, title: v.title, price: v.price, image: (v as { image?: string }).image, values: parts[i] })) };
}

/** The slim product sent to the browser for cards, grids, filters and quick-add. */
export type Lean = {
  handle: string; title: string; brand: string; price: number; maxPrice: number; compareAt?: number; image?: string; image2?: string;
  collections: string[]; features: string[]; colours: string[]; variantCount: number; firstVariant?: { id: string; title: string; price: number };
  order: number;
};
export function lean(p: Product, order = 0): Lean {
  const vs = p.variants || [];
  const prices = vs.length ? vs.map(v => v.price) : [p.price];
  const { options } = optionsOf(p);
  const colours = options.find(o => o.name === "Colour")?.values ?? [];
  return {
    handle: p.handle, title: p.title, brand: brandOf(p), price: Math.min(...prices), maxPrice: Math.max(...prices),
    compareAt: p.compareAt && Math.round((1 - Math.min(...prices) / p.compareAt) * 100) >= 1 ? p.compareAt : undefined, // a "sale" must show at least 1% off
    image: p.image || undefined, image2: (p.images || []).find(u => u && u !== p.image) || undefined,
    collections: p.collections, features: featuresOf(p.tags), colours, variantCount: Math.max(1, vs.length),
    firstVariant: vs.length === 1 ? { id: vs[0].id, title: vs[0].title, price: vs[0].price } : vs.length === 0 ? { id: p.handle + "-0", title: "", price: p.price } : undefined,
    order,
  };
}
export const leanAll = (items: Product[]) => items.map((p, i) => lean(p, i));

export const discountPct = (price: number, compareAt?: number) => compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0;

/** Related products for the product page: same first collection, then same brand. */
export function related(p: Product, n = 12): Product[] {
  const seen = new Set([p.handle]); const out: Product[] = [];
  const push = (xs: Product[]) => { for (const x of xs) if (!seen.has(x.handle) && out.length < n) { seen.add(x.handle); out.push(x); } };
  for (const c of p.collections) push(catalogue.filter(x => x.collections.includes(c)));
  push(catalogue.filter(x => brandOf(x) === brandOf(p)));
  return out;
}
/** Accessories that suit a product (phones → covers, chargers; laptops → chargers, bags; else accessories). */
export function accessoriesFor(p: Product, n = 8): Product[] {
  const t = p.title.toLowerCase(); const cols = p.collections;
  let pool: Product[];
  if (cols.some(c => ["phones", "iphone-boxed"].includes(c)) || /iphone|samsung|galaxy|tecno|infinix|redmi|phone/.test(t)) {
    const model = (t.match(/(iphone \d+( pro)?( max)?|s\d{2}( ultra)?|a\d{2})/) || [])[0];
    pool = catalogue.filter(x => x.collections.includes("phone-covers") && (!model || x.title.toLowerCase().includes(model) || (x.variants || []).some(v => v.title.toLowerCase().includes(model))));
    pool = [...pool, ...catalogue.filter(x => x.collections.includes("chargers") || x.collections.includes("powerbanks"))];
  } else if (cols.some(c => c.includes("laptop") || c === "macbooks" || c === "computers")) {
    pool = catalogue.filter(x => x.collections.includes("accessories") && /laptop|mouse|bag|charger|adapter|hub|keyboard|usb/i.test(x.title));
  } else pool = catalogue.filter(x => x.collections.includes("accessories"));
  return pool.filter(x => x.handle !== p.handle).slice(0, n);
}

/** Balance block tags in Shopify description HTML so a stray </div> can't break the page layout
 *  (unbalanced markup is re-parsed differently by the browser and React then fails to hydrate). */
export function cleanHtml(html: string): string {
  const TAGS = new Set(["div", "section", "article", "ul", "ol", "li", "table", "tbody", "thead", "tr", "td", "th", "p", "span", "a", "strong", "em", "b", "i", "h1", "h2", "h3", "h4", "h5", "h6"]);
  const stack: string[] = []; let out = "";
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>|<!--[\s\S]*?-->|<(style|script)\b[^>]*>[\s\S]*?<\/\4>/g;
  let last = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    out += html.slice(last, m.index); last = re.lastIndex;
    if (m[4] || !m[2]) { if (m[4] !== "script") out += m[0]; continue; } // keep comments/styles, drop scripts
    const tag = m[2].toLowerCase();
    if (!TAGS.has(tag) || m[3]) { out += m[0]; continue; }
    if (!m[1]) { stack.push(tag); out += m[0]; continue; }
    const at = stack.lastIndexOf(tag);
    if (at < 0) continue; // stray closing tag: drop it
    while (stack.length > at) out += `</${stack.pop()}>`;
  }
  out += html.slice(last);
  while (stack.length) out += `</${stack.pop()}>`;
  return out;
}
