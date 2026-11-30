import Link from "next/link";
import { site } from "@/data/site";
import { byCollection, deals } from "@/lib/catalogue";
import { Slideshow } from "@/components/Slideshow";
import { Grid, Rail } from "@/components/ProductCard";

export default function Home() {
  const bn = [...site.benefits, ...site.benefits];
  const d = deals().slice(0, 8); const best = byCollection("best-sellers").slice(0, 8);
  return (
    <>
      <Slideshow />
      <section className="sec first"><div className="page">
        <div className="sh"><div><span className="eyebrow">Shop by brand</span><h2>Shop by Brand</h2><p>Find products from brands you already know.</p></div></div>
        <div className="brands">{site.brands.map(([n, h]) => <Link key={h} className="brand" href={`/collections/${h}`}><span className="lt">{n[0]}</span>{n}</Link>)}</div>
      </div></section>
      <div className="benefits"><div className="track">{[...bn, ...bn].map((t, i) => <span key={i}>{i % 5 === 0 ? <b>{t}</b> : t}</span>)}</div></div>
      {d.length > 0 && <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Offers</span><h2>Deals &amp; Discounts</h2><p>Shop products with genuine price reductions.</p></div><Link href="/collections/best-sellers">View Deals &rarr;</Link></div>
        <Grid items={d} deal /></div></section>}
      {best.length > 0 && <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Popular</span><h2>Best Sellers</h2><p>Popular products currently featured by Alofind.</p></div><Link href="/collections/best-sellers">View All &rarr;</Link></div>
        <Grid items={best} /></div></section>}
      <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Collections</span><h2>Shop by Collection</h2></div></div>
        <div className="tiles">{site.collectionTiles.map(([t, h]) => <Link key={h} className="tile" href={`/collections/${h}`}>{t}</Link>)}</div>
      </div></section>
      {site.rails.map(([t, h]) => { const it = byCollection(h).slice(0, 12); return it.length === 0 ? null : (
        <section className="sec" key={h}><div className="page"><div className="sh"><div><h2>{t}</h2></div><Link href={`/collections/${h}`}>View All &rarr;</Link></div><Rail items={it} /></div></section>); })}
      <section className="sec"><div className="page"><div className="cols">
        {site.trust.map(([t, s]) => <div key={t}><div className="ic">&#10003;</div><h3>{t}</h3><p>{s}</p></div>)}
      </div></div></section>
    </>
  );
}
