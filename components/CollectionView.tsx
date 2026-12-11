"use client";
// Collection page body: filter sidebar (desktop) / filter drawer (mobile), active-filter chips, sort, grid/list view,
// pagination and a promo tile. All state lives in the URL (?brand=…&min=…&sort=…&page=…) so links are shareable
// and refresh-safe. Counts next to each option are worked out with the other filters applied.
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { Lean } from "@/lib/store";
import { Grid, swatch } from "./ProductCard";
import { IconChevron, IconClose, IconFilter, IconGrid, IconList, useOverlay } from "./ui";
import { site } from "@/data/site";

const PER_PAGE = 24;
const SORTS: [string, string][] = [["", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["discount", "Biggest discount"], ["az", "Name: A to Z"], ["za", "Name: Z to A"]];
const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

type F = { brand: string[]; cat: string[]; colour: string[]; feature: string[]; min?: number; max?: number; sale: boolean };
const readF = (sp: URLSearchParams): F => ({
  brand: sp.getAll("brand"), cat: sp.getAll("cat"), colour: sp.getAll("colour"), feature: sp.getAll("feature"),
  min: sp.get("min") ? Number(sp.get("min")) || undefined : undefined, max: sp.get("max") ? Number(sp.get("max")) || undefined : undefined, sale: sp.get("sale") === "1",
});
function match(p: Lean, f: F, skip?: keyof F) {
  if (skip !== "brand" && f.brand.length && !f.brand.some(b => b.toLowerCase() === p.brand.toLowerCase())) return false;
  if (skip !== "cat" && f.cat.length && !f.cat.some(c => p.collections.includes(c))) return false;
  if (skip !== "colour" && f.colour.length && !f.colour.some(c => p.colours.map(x => x.toLowerCase()).includes(c.toLowerCase()))) return false;
  if (skip !== "feature" && f.feature.length && !f.feature.every(x => p.features.includes(x))) return false;
  if (skip !== "min" && f.min !== undefined && p.maxPrice < f.min) return false;
  if (skip !== "max" && f.max !== undefined && p.price > f.max) return false;
  if (skip !== "sale" && f.sale && !(p.compareAt && p.compareAt > p.price)) return false;
  return true;
}
const count = <T,>(xs: T[], key: (x: T) => string[]) => { const m = new Map<string, number>(); for (const x of xs) for (const k of new Set(key(x))) m.set(k, (m.get(k) || 0) + 1); return m; };

export function CollectionView({ items, handle, title, description, crumbs, catTitles, query }: {
  items: Lean[]; handle: string; title: string; description?: string; crumbs: { label: string; href?: string }[]; catTitles: Record<string, string>; query?: string;
}) {
  const urlSp = useSearchParams(); const router = useRouter(); const path = usePathname();
  const [pending, start] = useTransition();
  // filters react instantly from local state; the URL is updated in the background (and wins if it changes, e.g. Back)
  const [qs, setQs] = useState(urlSp.toString());
  useEffect(() => { setQs(urlSp.toString()); }, [urlSp]);
  const sp = useMemo(() => new URLSearchParams(qs), [qs]);
  const [drawer, setDrawer] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const f = readF(sp);
  const sort = sp.get("sort") || ""; const view = sp.get("view") === "list" ? "list" : "grid"; const page = Math.max(1, Number(sp.get("page")) || 1);

  const set = (mut: (p: URLSearchParams) => void, keepPage = false) => {
    const p = new URLSearchParams(qs); mut(p); if (!keepPage) p.delete("page");
    const next = p.toString(); setQs(next); start(() => router.replace(next ? `${path}?${next}` : path, { scroll: false }));
  };
  const toggle = (k: string, v: string) => set(p => { const all = p.getAll(k); p.delete(k); (all.includes(v) ? all.filter(x => x !== v) : [...all, v]).forEach(x => p.append(k, x)); });
  const clearAll = () => set(p => { ["brand", "cat", "colour", "feature", "min", "max", "sale"].forEach(k => p.delete(k)); });

  const filtered = useMemo(() => items.filter(p => match(p, f)), [items, sp]); // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = useMemo(() => {
    const s = [...filtered];
    if (sort === "price-asc") s.sort((a, b) => a.price - b.price); else if (sort === "price-desc") s.sort((a, b) => b.price - a.price);
    else if (sort === "az") s.sort((a, b) => a.title.localeCompare(b.title)); else if (sort === "za") s.sort((a, b) => b.title.localeCompare(a.title));
    else if (sort === "discount") s.sort((a, b) => ((b.compareAt ? 1 - b.price / b.compareAt : 0) - (a.compareAt ? 1 - a.price / a.compareAt : 0)));
    else s.sort((a, b) => a.order - b.order);
    return s;
  }, [filtered, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE)); const pg = Math.min(page, pages);
  const shown = sorted.slice((pg - 1) * PER_PAGE, pg * PER_PAGE);

  // facet options and counts (each group counted with the other groups applied)
  const facets = useMemo(() => {
    const brands = count(items.filter(p => match(p, f, "brand")), p => [p.brand]);
    const cats = count(items.filter(p => match(p, f, "cat")), p => p.collections.filter(c => c !== handle && catTitles[c]));
    const colours = count(items.filter(p => match(p, f, "colour")), p => p.colours.map(c => c.toLowerCase()));
    const feats = count(items.filter(p => match(p, f, "feature")), p => p.features);
    const sale = items.filter(p => match(p, f, "sale") && p.compareAt && p.compareAt > p.price).length;
    const prices = items.map(p => p.price); const lo = prices.length ? Math.min(...prices) : 0; const hi = prices.length ? Math.max(...prices) : 0;
    return { brands: [...brands].sort((a, b) => b[1] - a[1]), cats: [...cats].sort((a, b) => b[1] - a[1]), colours: [...colours].sort((a, b) => b[1] - a[1]), feats: [...feats].sort((a, b) => b[1] - a[1]), sale, lo, hi };
  }, [items, sp]); // eslint-disable-line react-hooks/exhaustive-deps

  const chips: { label: string; rm: () => void }[] = [
    ...f.brand.map(v => ({ label: v, rm: () => toggle("brand", v) })), ...f.cat.map(v => ({ label: catTitles[v] || v, rm: () => toggle("cat", v) })),
    ...f.colour.map(v => ({ label: v, rm: () => toggle("colour", v) })), ...f.feature.map(v => ({ label: v, rm: () => toggle("feature", v) })),
    ...(f.min !== undefined || f.max !== undefined ? [{ label: `${f.min !== undefined ? money(f.min) : "Any"} – ${f.max !== undefined ? money(f.max) : "Any"}`, rm: () => set(p => { p.delete("min"); p.delete("max"); }) }] : []),
    ...(f.sale ? [{ label: "On sale", rm: () => set(p => p.delete("sale")) }] : []),
  ];
  const goPage = (n: number) => { set(p => { if (n > 1) p.set("page", String(n)); else p.delete("page"); }, true); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const panel = <FilterPanel key={`${f.min ?? ""}-${f.max ?? ""}`} f={f} facets={facets} catTitles={catTitles} toggle={toggle} set={set} />;
  const promoAt = !chips.length && pg === 1 && sorted.length > 8 ? 7 : -1;

  return (
    <div className="page coll">
      <nav className="crumb" aria-label="Breadcrumb"><ol>{crumbs.map((c, i) => <li key={i}>{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>)}</ol></nav>
      <div className="chead"><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>
      <div className="clayout">
        <aside className="fside" aria-label="Filters">{panel}</aside>
        <div className="cmain" ref={top}>
          <div className="toolbar">
            <button className="fbtn" onClick={() => setDrawer(true)} aria-controls="fdrawer" aria-expanded={drawer}><IconFilter size={18} />Filters{chips.length ? ` (${chips.length})` : ""}</button>
            <p className="rcount" aria-live="polite">{sorted.length} {sorted.length === 1 ? "product" : "products"}{query ? ` for “${query}”` : ""}</p>
            <div className="tright">
              <label className="sortl"><span className="sr">Sort by</span>
                <select value={sort} onChange={e => set(p => { if (e.target.value) p.set("sort", e.target.value); else p.delete("sort"); })} aria-label="Sort by">
                  {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></label>
              <div className="vt" role="group" aria-label="View">
                <button aria-pressed={view === "grid"} aria-label="Grid view" onClick={() => set(p => p.delete("view"), true)}><IconGrid size={18} /></button>
                <button aria-pressed={view === "list"} aria-label="List view" onClick={() => set(p => p.set("view", "list"), true)}><IconList size={18} /></button>
              </div>
            </div>
          </div>
          {chips.length > 0 && <div className="chips">{chips.map(c => <button key={c.label} className="chip" onClick={c.rm} aria-label={`Remove filter ${c.label}`}>{c.label}<IconClose size={14} /></button>)}<button className="linkbtn" onClick={clearAll}>Clear all</button></div>}
          <div className={"gwrap" + (pending ? " busy" : "")} aria-busy={pending}>
            {sorted.length === 0 ? (
              <div className="noresult"><h2>No products match these filters</h2><p className="muted">Try removing a filter, or ask us on WhatsApp: we can source most phones, laptops and accessories.</p>
                <div className="row gap"><button className="btn" onClick={clearAll}>Clear all filters</button><a className="btn sec2" href={`${site.whatsapp}?text=${encodeURIComponent(`Hi Alofind, I'm looking for ${query || title}`)}`}>Ask on WhatsApp</a></div></div>
            ) : promoAt > 0 && view === "grid" ? (
              <>
                <Grid items={shown.slice(0, promoAt)} />
                <div className="ptile"><div><span className="eyebrow">Can't find it?</span><b>We source it for you</b><p>Tell us the model and budget. We reply on WhatsApp with price and delivery.</p></div>
                  <a className="btn" href={`${site.whatsapp}?text=${encodeURIComponent(`Hi Alofind, I'm looking for a product in ${title}`)}`}>WhatsApp us</a></div>
                <Grid items={shown.slice(promoAt)} />
              </>
            ) : <Grid items={shown} list={view === "list"} />}
          </div>
          {pages > 1 && <nav className="pager" aria-label="Pages">
            <button onClick={() => goPage(pg - 1)} disabled={pg === 1} aria-label="Previous page"><IconChevron dir="left" size={16} /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).filter(n => n === 1 || n === pages || Math.abs(n - pg) <= 1).map((n, i, a) => (
              <span key={n}>{i > 0 && n - a[i - 1] > 1 && <span className="gap">…</span>}<button aria-current={n === pg ? "page" : undefined} className={n === pg ? "on" : ""} onClick={() => goPage(n)}>{n}</button></span>
            ))}
            <button onClick={() => goPage(pg + 1)} disabled={pg === pages} aria-label="Next page"><IconChevron dir="right" size={16} /></button>
          </nav>}
        </div>
      </div>
      <FilterDrawer open={drawer} onClose={() => setDrawer(false)} results={sorted.length} onClear={clearAll} hasChips={chips.length > 0}>{panel}</FilterDrawer>
    </div>
  );
}

function Group({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [o, setO] = useState(open); const id = "fg-" + title.replace(/\W+/g, "");
  return <div className="fg"><button className="fgh" aria-expanded={o} aria-controls={id} onClick={() => setO(!o)}>{title}<IconChevron size={16} dir={o ? "up" : "down"} /></button><div id={id} hidden={!o} className="fgb">{children}</div></div>;
}

function FilterPanel({ f, facets, catTitles, toggle, set }: {
  f: F; facets: { brands: [string, number][]; cats: [string, number][]; colours: [string, number][]; feats: [string, number][]; sale: number; lo: number; hi: number };
  catTitles: Record<string, string>; toggle: (k: string, v: string) => void; set: (m: (p: URLSearchParams) => void) => void;
}) {
  const [min, setMin] = useState(f.min?.toString() ?? ""); const [max, setMax] = useState(f.max?.toString() ?? "");
  const [moreB, setMoreB] = useState(false);
  const applyPrice = (e?: React.FormEvent) => { e?.preventDefault(); set(p => { const a = Number(min), b = Number(max); if (min && a >= 0) p.set("min", String(a)); else p.delete("min"); if (max && b > 0) p.set("max", String(b)); else p.delete("max"); }); };
  const cb = (k: string, v: string, label: string, n: number, on: boolean) => (
    <label key={v} className={"opt" + (n === 0 && !on ? " dim" : "")}><input type="checkbox" checked={on} disabled={n === 0 && !on} onChange={() => toggle(k, v)} /><span>{label}</span><em>{n}</em></label>
  );
  const brands = moreB ? facets.brands : facets.brands.slice(0, 8);
  return (
    <div className="fpanel">
      <Group title="Availability">
        <label className={"opt" + (facets.sale === 0 && !f.sale ? " dim" : "")}><input type="checkbox" checked={f.sale} disabled={facets.sale === 0 && !f.sale} onChange={() => set(p => { if (f.sale) p.delete("sale"); else p.set("sale", "1"); })} /><span>On sale</span><em>{facets.sale}</em></label>
        <p className="muted sm">All listed products are available to order with delivery across Kenya.</p>
      </Group>
      <Group title="Price">
        <form className="price" onSubmit={applyPrice}>
          <label><span className="sr">Minimum price</span><input inputMode="numeric" type="number" min={0} placeholder={`From ${facets.lo.toLocaleString("en-KE")}`} value={min} onChange={e => setMin(e.target.value)} /></label>
          <span aria-hidden="true">–</span>
          <label><span className="sr">Maximum price</span><input inputMode="numeric" type="number" min={0} placeholder={`To ${facets.hi.toLocaleString("en-KE")}`} value={max} onChange={e => setMax(e.target.value)} /></label>
          <button className="btn sm">Go</button>
        </form>
        <div className="pq">{[[0, 5000], [5000, 20000], [20000, 50000], [50000, 0]].map(([a, b]) => (
          <button key={a} className="chip" onClick={() => { setMin(a ? String(a) : ""); setMax(b ? String(b) : ""); set(p => { if (a) p.set("min", String(a)); else p.delete("min"); if (b) p.set("max", String(b)); else p.delete("max"); }); }}>
            {b ? (a ? `${a / 1000}k – ${b / 1000}k` : `Under ${b / 1000}k`) : `${a / 1000}k +`}</button>))}</div>
      </Group>
      {facets.brands.length > 1 && <Group title="Brand">{brands.map(([v, n]) => cb("brand", v, v, n, f.brand.some(b => b.toLowerCase() === v.toLowerCase())))}
        {facets.brands.length > 8 && <button className="linkbtn" onClick={() => setMoreB(!moreB)}>{moreB ? "Show fewer" : `Show all ${facets.brands.length}`}</button>}</Group>}
      {facets.cats.length > 0 && <Group title="Product type">{facets.cats.map(([v, n]) => cb("cat", v, catTitles[v] || v, n, f.cat.includes(v)))}</Group>}
      {facets.colours.length > 1 && <Group title="Colour"><div className="swf">{facets.colours.map(([v, n]) => {
        const on = f.colour.map(x => x.toLowerCase()).includes(v);
        return <button key={v} className={"swb" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle("colour", v)} title={`${v} (${n})`}><span className="sw" style={{ background: swatch(v) }} /><span className="swl">{v}</span></button>;
      })}</div></Group>}
      {facets.feats.length > 0 && <Group title="Features & condition">{facets.feats.map(([v, n]) => cb("feature", v, v, n, f.feature.includes(v)))}</Group>}
    </div>
  );
}

function FilterDrawer({ open, onClose, children, results, onClear, hasChips }: { open: boolean; onClose: () => void; children: React.ReactNode; results: number; onClear: () => void; hasChips: boolean }) {
  const panel = useRef<HTMLDivElement>(null); useOverlay(open, onClose, panel);
  return (
    <div className={"drawer-wrap fdw" + (open ? " on" : "")} aria-hidden={!open}>
      <div className="backdrop" onClick={onClose} />
      <div ref={panel} id="fdrawer" className="drawer left" role="dialog" aria-modal="true" aria-label="Filters">
        <div className="dh"><b>Filters</b><button className="hbtn" aria-label="Close filters" onClick={onClose} data-autofocus><IconClose /></button></div>
        <div className="dscroll">{children}</div>
        <div className="dfoot row2">{hasChips && <button className="btn sec2" onClick={onClear}>Clear all</button>}<button className="btn" onClick={onClose}>Show {results} {results === 1 ? "result" : "results"}</button></div>
      </div>
    </div>
  );
}
