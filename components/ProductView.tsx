"use client";
// Product page body: gallery (thumbnails, prev/next, swipe, zoom lightbox), option selectors (combinations that don't
// exist are disabled; price and URL follow the chosen variant), quantity, add to cart / buy now with feedback,
// frequently bought together, detail sections, and a sticky purchase bar once the main button scrolls away.
import { MAX_QTY } from "@/lib/pricing";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Lean, Option, Variant } from "@/lib/store";
import { useCart } from "./Cart";
import { swatch } from "./ProductCard";
import { IconChat, IconChevron, IconClose, IconReturn, IconShield, IconTruck, IconZoom, Img, useOverlay, sized, srcSetFor } from "./ui";
import { site } from "@/data/site";

export type Spec = [string, string];
const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const sameImg = (a: string, b: string) => a.split("?")[0] === b.split("?")[0];
export function ProductView(props: {
  handle: string; title: string; brand: string; images: string[]; description: string; compareAt?: number;
  options: Option[]; variants: Variant[]; features: string[]; specs: Spec[]; bundle: Lean[]; collectionHref: string;
}) {
  const { handle, title, brand, images, description, compareAt, options, variants, specs, bundle } = props;
  const sp = useSearchParams(); const router = useRouter();
  const { add } = useCart();
  const initial = variants.find(v => v.id === sp.get("variant")) || variants[0];
  const [sel, setSel] = useState<string[]>(initial.values);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [img, setImg] = useState(0);
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);

  const variant = useMemo(() => variants.find(v => v.values.every((x, i) => x === sel[i])) || null, [sel, variants]);
  const complete = !!variant;
  const price = variant?.price ?? Math.min(...variants.map(v => v.price));
  const off = compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0;
  const selLabel = options.length ? sel.join(" / ") : "";

  // a value is available if some variant has it together with the other current choices
  const available = (oi: number, val: string) => variants.some(v => v.values[oi] === val && v.values.every((x, j) => j === oi || x === sel[j]));
  const choose = (oi: number, val: string) => {
    let next = sel.map((x, j) => (j === oi ? val : x));
    if (!variants.some(v => v.values.every((x, j) => x === next[j]))) { const fit = variants.find(v => v.values[oi] === val); if (fit) next = [...fit.values]; }
    setSel(next);
    // 1) the variant's own photo from Shopify, when the catalogue has one; 2) otherwise a photo whose file name names the colour
    const nv = variants.find(v => v.values.every((x, j) => x === next[j]));
    const own = nv?.image ? images.findIndex(u => sameImg(u, nv.image!)) : -1;
    if (own >= 0) { setImg(own); return; }
    const colourIdx = options.findIndex(o => o.name === "Colour");
    const c = colourIdx >= 0 ? next[colourIdx].toLowerCase().replace(/\s+/g, "-") : "";
    if (c) { const at = images.findIndex(u => u.toLowerCase().includes(c)); if (at >= 0) setImg(at); }
  };
  // keep the chosen variant in the URL (shareable, refresh-safe) without a page reload
  useEffect(() => {
    if (!variant || variants.length < 2) return;
    const u = new URL(window.location.href); if (u.searchParams.get("variant") === variant.id) return;
    u.searchParams.set("variant", variant.id); window.history.replaceState(null, "", u.toString());
  }, [variant, variants.length]);
  useEffect(() => {
    // show the sticky bar once the main buy buttons have scrolled above the screen (checked on scroll, once per frame)
    let raf = 0;
    const check = () => { raf = 0; const el = buyRef.current; if (el) setShowBar(el.getBoundingClientRect().bottom < 0); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("has-sbar", showBar); return () => document.documentElement.classList.remove("has-sbar"); }, [showBar]);

  const line = () => variant ? { key: handle + "::" + (variant.title || ""), variant: variant.title || undefined, handle, title, price: variant.price, image: variant.image || images[0] } : null;
  const doAdd = (thenCheckout = false) => {
    const l = line(); if (!l) { setState("error"); return; }
    setState("busy");
    try { add(l, qty, !thenCheckout); setState("done"); setTimeout(() => setState("idle"), 2000); if (thenCheckout) router.push("/checkout"); }
    catch { setState("error"); }
  };

  return (
    <>
      <div className="pdp">
        <Gallery images={images} title={title} index={img} setIndex={setImg} badge={off ? `-${off}%` : undefined} />
        <div className="pinfo">
          <Link href={`/collections/all?brand=${encodeURIComponent(brand)}`} className="vendor">{brand}</Link>
          <h1>{title}</h1>
          <div className="pprice" aria-live="polite">
            <span className={"pr" + (off ? " sale" : "")}>{complete ? money(price) : `From ${money(price)}`}</span>
            {off > 0 && <><s className="was">{money(compareAt!)}</s><span className="save">Save {money(compareAt! - price)}</span></>}
          </div>
          <p className={"avail big" + (complete ? "" : " warn")}>{complete ? "● Available to order · delivery across Kenya" : "This combination isn't available. Choose another option."}</p>
          {variant && variants.length > 1 && <p className="muted sm">Selected: {selLabel}</p>}

          {options.map((o, oi) => (
            <fieldset key={o.name} className="opts">
              <legend>{o.name}: <b>{sel[oi]}</b></legend>
              <div className={o.name === "Colour" ? "swrow" : "btnrow"}>
                {o.values.map(val => {
                  const ok = available(oi, val); const on = sel[oi] === val;
                  return o.name === "Colour"
                    ? <button key={val} type="button" className={"swopt" + (on ? " on" : "") + (ok ? "" : " na")} aria-pressed={on} aria-label={`${val}${ok ? "" : " (not available with this choice)"}`} title={val} onClick={() => choose(oi, val)}><span style={{ background: swatch(val) }} /></button>
                    : <button key={val} type="button" className={"vopt" + (on ? " on" : "") + (ok ? "" : " na")} aria-pressed={on} aria-label={`${val}${ok ? "" : " (not available with this choice)"}`} onClick={() => choose(oi, val)}>{val}</button>;
                })}
              </div>
            </fieldset>
          ))}

          <div className="buy" ref={buyRef}>
            <div className="qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}>−</button>
              <input aria-label="Quantity" inputMode="numeric" value={qty} onChange={e => setQty(Math.max(1, Math.min(MAX_QTY, Number(e.target.value.replace(/\D/g, "")) || 1)))} />
              <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))}>+</button>
            </div>
            <button className={"btn atc" + (state === "done" ? " ok" : "")} disabled={!complete || state === "busy"} onClick={() => doAdd(false)}>
              {!complete ? "Unavailable" : state === "busy" ? "Adding…" : state === "done" ? "Added to cart ✓" : "Add to cart"}</button>
            <button className="btn dark full" disabled={!complete || state === "busy"} onClick={() => doAdd(true)}>Buy it now</button>
          </div>
          {state === "error" && <p className="err" role="alert">Please choose an available option first.</p>}
          <ul className="perks">
            <li><IconTruck size={20} /><span><b>Delivery across Kenya</b> · flat {money(site.deliveryFee)}, pay on delivery (cash or M-Pesa)</span></li>
            <li><IconChat size={20} /><span><b>Questions?</b> <a href={`${site.whatsapp}?text=${encodeURIComponent(`Hi Alofind, I'm interested in ${title}${selLabel ? ` (${selLabel})` : ""}`)}`}>Ask on WhatsApp</a> or call {site.phone}</span></li>
            <li><IconShield size={20} /><span><b>Genuine products</b> · warranty as stated for each item</span></li>
          </ul>
          {bundle.length > 0 && complete && <Bundle main={{ title, price, line: line()! }} items={bundle} qty={qty} />}
        </div>
      </div>
      <Details description={description} specs={specs} features={props.features} />
      <div className={"sbar" + (showBar ? " on" : "")} aria-hidden={!showBar}>
        <div className="page sbar-in">
          <span className="sbi"><Img src={images[0]} alt="" sizes="80px" max={320} /></span>
          <div className="sbt"><b>{title}</b>{selLabel && <span className="muted sm">{selLabel}</span>}</div>
          <b className="sbp">{money(price)}</b>
          <button className="btn" tabIndex={showBar ? 0 : -1} disabled={!complete} onClick={() => doAdd(false)}>{state === "done" ? "Added ✓" : "Add to cart"}</button>
        </div>
      </div>
    </>
  );
}

function Gallery({ images, title, index, setIndex, badge }: { images: string[]; title: string; index: number; setIndex: (n: number) => void; badge?: string }) {
  const [lb, setLb] = useState(false); const tx = useRef(0); const n = images.length;
  const go = (d: number) => n && setIndex((index + d + n) % n);
  if (!n) return <div className="gal"><div className="gmain"><Img alt={title} /></div></div>;
  return (
    <div className="gal">
      <div className="gmain" onTouchStart={e => { tx.current = e.touches[0].clientX; }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - tx.current; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>
        <button className="gzoom-area" aria-label="Open image full screen" onClick={() => setLb(true)}><Img key={images[index]} src={images[index]} alt={`${title}, image ${index + 1} of ${n}`} eager sizes="(max-width: 1023px) 100vw, 640px" max={1800} /></button>
        {badge && <span className="badge">{badge}</span>}
        <button className="gz" aria-label="Zoom image" onClick={() => setLb(true)}><IconZoom size={20} /></button>
        {n > 1 && <><button className="gar pv" aria-label="Previous image" onClick={() => go(-1)}><IconChevron dir="left" /></button><button className="gar nx" aria-label="Next image" onClick={() => go(1)}><IconChevron dir="right" /></button>
          <span className="gcount">{index + 1} / {n}</span></>}
      </div>
      {n > 1 && <div className="thumbs" role="tablist" aria-label="Product images">{images.map((u, i) => (
        <button key={u} role="tab" aria-selected={i === index} aria-label={`Show image ${i + 1}`} className={i === index ? "on" : ""} onClick={() => setIndex(i)}><Img src={u} alt="" sizes="80px" max={320} /></button>))}</div>}
      <Lightbox open={lb} onClose={() => setLb(false)} images={images} index={index} setIndex={setIndex} title={title} />
    </div>
  );
}

function Lightbox({ open, onClose, images, index, setIndex, title }: { open: boolean; onClose: () => void; images: string[]; index: number; setIndex: (n: number) => void; title: string }) {
  const panel = useRef<HTMLDivElement>(null); const [zoom, setZoom] = useState(false); const [origin, setOrigin] = useState("50% 50%"); const tx = useRef(0);
  useOverlay(open, onClose, panel);
  const n = images.length; const go = (d: number) => { setZoom(false); setIndex((index + d + n) % n); };
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); });
  if (!open) return null;
  return (
    <div className="lb" ref={panel} role="dialog" aria-modal="true" aria-label={`${title} images`}>
      <button className="hbtn lbx" aria-label="Close" onClick={onClose} data-autofocus><IconClose /></button>
      <div className={"lbimg" + (zoom ? " z" : "")} onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); setZoom(!zoom); }}
        onMouseMove={e => { if (!zoom) return; const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
        onTouchStart={e => { tx.current = e.touches[0].clientX; }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - tx.current; if (!zoom && Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>
        <img src={sized(images[index], 1800)} srcSet={srcSetFor(images[index])} sizes="100vw" alt={`${title}, image ${index + 1}`} style={{ transformOrigin: origin }} />
      </div>
      <p className="lbhint">{zoom ? "Click to zoom out" : "Click the image to zoom"} · {index + 1} / {n}</p>
      {n > 1 && <><button className="gar pv" aria-label="Previous image" onClick={() => go(-1)}><IconChevron dir="left" /></button><button className="gar nx" aria-label="Next image" onClick={() => go(1)}><IconChevron dir="right" /></button></>}
    </div>
  );
}

function Bundle({ main, items, qty }: { main: { title: string; price: number; line: { key: string; variant?: string; handle: string; title: string; price: number; image?: string } }; items: Lean[]; qty: number }) {
  const { add } = useCart(); const [on, setOn] = useState<string[]>(items.map(i => i.handle)); const [done, setDone] = useState(false);
  const total = main.price * qty + items.filter(i => on.includes(i.handle)).reduce((a, i) => a + i.price, 0);
  return (
    <div className="bundle">
      <p className="mh">Frequently bought together</p>
      <label className="bl"><input type="checkbox" checked disabled /><span>This item: {main.title}</span><b>{money(main.price)}</b></label>
      {items.map(i => <label key={i.handle} className="bl"><input type="checkbox" checked={on.includes(i.handle)} onChange={() => setOn(o => o.includes(i.handle) ? o.filter(x => x !== i.handle) : [...o, i.handle])} />
        <span className="bim"><Img src={i.image} alt="" sizes="80px" max={320} /></span><span><Link href={`/products/${i.handle}`}>{i.title}</Link></span><b>{money(i.price)}</b></label>)}
      <button className="btn sec2 full" onClick={() => {
        const extras = items.filter(i => on.includes(i.handle) && i.firstVariant);
        add(main.line, qty, extras.length === 0);
        extras.forEach((i, k) => add({ key: i.handle + "::" + (i.firstVariant!.title || ""), variant: i.firstVariant!.title || undefined, handle: i.handle, title: i.title, price: i.firstVariant!.price, image: i.image }, 1, k === extras.length - 1));
        setDone(true); setTimeout(() => setDone(false), 2000);
      }}>{done ? "Added ✓" : `Add ${on.length + 1} to cart · ${money(total)}`}</button>
    </div>
  );
}

function Details({ description, specs, features }: { description: string; specs: Spec[]; features: string[] }) {
  const bullets = useMemo(() => [...description.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => m[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean).slice(0, 10), [description]);
  const secs: [string, React.ReactNode][] = [
    ["Description", description ? <div className="rte" dangerouslySetInnerHTML={{ __html: description }} /> : <p className="muted">Ask us on WhatsApp for full details of this product.</p>],
    ...(bullets.length || features.length ? [["Key features", <ul key="kf" className="kf">{bullets.map(b => <li key={b}>{b}</li>)}{!bullets.length && features.map(f => <li key={f}>{f}</li>)}</ul>] as [string, React.ReactNode]] : []),
    ["Specifications", <table key="sp" className="spec"><tbody>{specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>],
    ["Shipping & delivery", <div key="sh"><p>We deliver across Kenya. Delivery is a flat {money(site.deliveryFee)} and you pay on delivery, by cash or M-Pesa.</p><p>After you order we confirm on WhatsApp with the delivery time for your town.</p></div>],
    ["Returns & warranty", <div key="rw"><p>Warranty is as stated for this item{features.includes("1 year warranty") ? " (1 year)" : ""}. Check the product when it arrives and tell us straight away if anything is wrong.</p><p>For a return or a warranty claim, contact us on <a href={site.whatsapp}>WhatsApp</a> or call {site.phone} before sending anything back.</p></div>],
  ];
  const [open, setOpen] = useState(0);
  return (
    <section className="pdetails" aria-label="Product details">
      {secs.map(([t, body], i) => (
        <div key={t} className="pd">
          <h2><button aria-expanded={open === i} aria-controls={`pd-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>{t}<IconChevron size={18} dir={open === i ? "up" : "down"} /></button></h2>
          <div id={`pd-${i}`} hidden={open !== i} className="pdb">{body}</div>
        </div>
      ))}
      <p className="muted sm"><IconReturn size={14} /> Prices and availability can change. We confirm every order on WhatsApp before delivery.</p>
    </section>
  );
}
