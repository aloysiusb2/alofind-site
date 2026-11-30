import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byHandle, money, byCollection } from "@/lib/catalogue";
import { AddToCart } from "@/components/AddToCart";
import { Rail } from "@/components/ProductCard";
import { site } from "@/data/site";
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params; const p = byHandle(handle); if (!p) return {};
  return { title: p.seoTitle || `${p.title} | Alofind Kenya`, description: (p.seoDescription || p.description || p.title).replace(/<[^>]+>/g, "").slice(0, 155) };
}
export default async function Product({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params; const p = byHandle(handle); if (!p) notFound();
  const related = byCollection(p.collections[0] || "").filter(x => x.handle !== p.handle).slice(0, 8);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.title, image: p.images || (p.image ? [p.image] : []), brand: p.vendor, offers: { "@type": "Offer", priceCurrency: "KES", price: p.price, availability: "https://schema.org/InStock" } };
  return (<div className="page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <div className="pdp">
      <div className="gal">{p.image ? <img src={p.image} alt={p.title} /> : null}<div style={{display:"flex",gap:8,marginTop:8,overflowX:"auto"}}>{(p.images||[]).slice(1,6).map(u => <img key={u} src={u} alt="" style={{width:80,height:80,objectFit:"contain"}} />)}</div></div>
      <div>{p.vendor && <small>{p.vendor}</small>}<h1>{p.title}</h1>
        {p.compareAt && p.compareAt > p.price ? <div><span className="was" style={{marginLeft:0}}>{money(p.compareAt)}</span></div> : null}
        <p className="stock">&#9679; In stock</p>
        <AddToCart p={p} />
        <p style={{ marginTop: 20 }}><a href={`${site.whatsapp}?text=${encodeURIComponent("Hi, I am interested in " + p.title)}`}>Ask about this product on WhatsApp</a></p>
        {p.description && <div dangerouslySetInnerHTML={{ __html: p.description }} />}
      </div></div>
    {related.length > 0 && <section className="sec"><div className="sh"><h2>You may also like</h2></div><Rail items={related} /></section>}
  </div>);
}
