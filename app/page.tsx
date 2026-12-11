import Link from "next/link";
import { site } from "@/data/site";
import { byCollection, deals, catalogue } from "@/lib/catalogue";
import { lean } from "@/lib/store";
import { Slideshow } from "@/components/Slideshow";
import { Grid, Rail } from "@/components/ProductCard";
import { Img, IconTruck, IconShield, IconChat } from "@/components/ui";

const pic = (h: string) => byCollection(h).find(p => p.image)?.image;
const brandCount = (b: string) => catalogue.filter(p => (p.vendor || "").toLowerCase().startsWith(b.toLowerCase())).length;

export default function Home() {
  const bn = [...site.benefits, ...site.benefits];
  const d = deals().slice(0, 10).map(p => lean(p)); const best = byCollection("best-sellers").slice(0, 10).map(p => lean(p));
  const brands = site.brands.filter(([n]) => brandCount(n.split(" ")[0]) > 0);
  return (
    <>
      <Slideshow />
      <section className="sec first"><div className="page">
        <div className="sh"><div><span className="eyebrow">Shop by category</span><h2>Featured categories</h2></div><Link href="/collections/all">All products &rarr;</Link></div>
        <div className="cats">{site.collectionTiles.map(([t, h]) => <Link key={h} className="cat" href={`/collections/${h}`}><span className="ci"><Img src={pic(h)} alt="" sizes="(max-width: 767px) 45vw, 220px" max={640} /></span><span className="cl">{t}</span></Link>)}</div>
      </div></section>
      <div className="benefits" aria-hidden="true"><div className="track">{[...bn, ...bn].map((t, i) => <span key={i}>{i % 5 === 0 ? <b>{t}</b> : t}</span>)}</div></div>
      {d.length > 0 && <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Offers</span><h2>Deals &amp; Discounts</h2><p>Products with genuine price reductions.</p></div><Link href="/collections/all?sale=1">View all deals &rarr;</Link></div>
        <Grid items={d} /></div></section>}
      <section className="sec"><div className="page promos">
        <Link className="promo dark" href="/collections/all-laptops"><span className="eyebrow">Laptops</span><b>Business & student laptops</b><span>HP, Lenovo, Dell and MacBook, new and Ex-UK.</span><span className="btn sm">Shop laptops</span><span className="pim"><Img src={pic("business-laptops-kenya")} alt="" sizes="(max-width: 767px) 45vw, 260px" max={640} /></span></Link>
        <Link className="promo" href="/collections/phone-covers"><span className="eyebrow">Covers</span><b>Find your phone cover</b><span>iPhone and Samsung models in many colours.</span><span className="btn sm">Shop covers</span><span className="pim"><Img src={pic("phone-covers")} alt="" sizes="(max-width: 767px) 45vw, 260px" max={640} /></span></Link>
        <Link className="promo red" href="/collections/powerbanks-and-chargers"><span className="eyebrow">Charging</span><b>Powerbanks & chargers</b><span>Oraimo, Anker and more.</span><span className="btn sm light">Shop charging</span><span className="pim"><Img src={pic("powerbanks-and-chargers")} alt="" sizes="(max-width: 767px) 45vw, 260px" max={640} /></span></Link>
      </div></section>
      {best.length > 0 && <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Popular</span><h2>Best Sellers</h2></div><Link href="/collections/best-sellers">View All &rarr;</Link></div>
        <Grid items={best} /></div></section>}
      <section className="sec"><div className="page">
        <div className="sh"><div><span className="eyebrow">Shop by brand</span><h2>Shop by Brand</h2><p>Find products from brands you already know.</p></div></div>
        <div className="brands">{brands.map(([n]) => <Link key={n} className="brand" href={`/collections/all?brand=${encodeURIComponent(n === "Xiaomi" ? "Xiaomi" : n === "TECNO" ? "Tecno" : n)}`}><span className="lt">{n[0]}</span>{n}</Link>)}</div>
      </div></section>
      {site.rails.map(([t, h]) => { const it = byCollection(h).slice(0, 12).map(p => lean(p)); return it.length === 0 ? null : (
        <section className="sec" key={h}><div className="page"><div className="sh"><div><h2>{t}</h2></div><Link href={`/collections/${h}`}>View All &rarr;</Link></div><Rail items={it} label={t} /></div></section>); })}
      <section className="sec"><div className="page"><div className="cols">
        <div><span className="ic"><IconShield size={22} /></span><h3>Genuine products</h3><p>Shop with confidence.</p></div>
        <div><span className="ic"><IconTruck size={22} /></span><h3>Delivery across Kenya</h3><p>Flat KSh {site.deliveryFee} delivery, pay on delivery.</p></div>
        <div><span className="ic"><IconChat size={22} /></span><h3>WhatsApp support</h3><p>We are here to help.</p></div>
        <div><span className="ic">✓</span><h3>Secure ordering</h3><p>We confirm every order before delivery.</p></div>
      </div></div></section>
    </>
  );
}
