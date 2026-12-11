import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { byHandle } from "@/lib/catalogue";
import { optionsOf, lean, related, accessoriesFor, brandOf, collectionTitle, featuresOf, cleanHtml } from "@/lib/store";
import { ProductView, Spec } from "@/components/ProductView";
import { Rail } from "@/components/ProductCard";
import { RecentlyViewed } from "@/components/RecentlyViewed";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params; const p = byHandle(handle); if (!p) return {};
  return { title: p.seoTitle || `${p.title} | Alofind Kenya`, description: (p.seoDescription || p.description || p.title).replace(/<[^>]+>/g, "").slice(0, 155), openGraph: { images: p.image ? [p.image] : [] } };
}

/** Specification rows only from facts in the product's own tags (nothing invented). */
function specsOf(tags: string[] = [], brand: string): Spec[] {
  const t = (re: RegExp) => tags.find(x => re.test(x.trim()));
  const rows: Spec[] = [["Brand", brand]];
  const cond = ["Brand New", "Ex-UK", "Boxed", "Refurbished"].filter(c => tags.some(x => x.trim().toLowerCase() === c.toLowerCase()));
  if (cond.length) rows.push(["Condition", cond.join(", ")]);
  const cpu = t(/^(core )?i[3579]$|ryzen|celeron|pentium|apple m\d/i); if (cpu) rows.push(["Processor", cpu.replace(/^i(\d)$/i, "Core i$1")]);
  const ram = t(/^\d+\s?gb ram$/i); if (ram) rows.push(["Memory", ram]);
  const ssd = t(/^\d+\s?(gb|tb) (ssd|hdd|storage)$/i); if (ssd) rows.push(["Storage", ssd]);
  if (t(/^touch ?screen$/i)) rows.push(["Display", "Touchscreen"]);
  if (t(/^2-in-1$/i)) rows.push(["Form factor", "2-in-1"]);
  const conn = tags.filter(x => /^(usb-?c|magsafe|bluetooth|wireless|wi-?fi)/i.test(x.trim())); if (conn.length) rows.push(["Connectivity", [...new Set(conn.map(s => s.trim()))].join(", ")]);
  const war = t(/warranty/i); if (war) rows.push(["Warranty", war]);
  return rows;
}

export default async function Product({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params; const p = byHandle(handle); if (!p) notFound();
  const { options, variants } = optionsOf(p);
  const brand = brandOf(p);
  const rel = related(p, 12).map(x => lean(x));
  const acc = accessoriesFor(p, 8).map(x => lean(x));
  const col = p.collections[0];
  // product photos, then any variant photo not already in the list (compared without the ?v= version)
  const images: string[] = [];
  for (const u of [p.image, ...(p.images || []), ...(p.variants || []).map(v => v.image)]) if (u && !images.some(x => x.split("?")[0] === u.split("?")[0])) images.push(u);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.title, image: images, brand: { "@type": "Brand", name: brand }, description: (p.description || "").replace(/<[^>]+>/g, " ").slice(0, 500),
    offers: variants.length > 1
      ? { "@type": "AggregateOffer", priceCurrency: "KES", lowPrice: Math.min(...variants.map(v => v.price)), highPrice: Math.max(...variants.map(v => v.price)), offerCount: variants.length }
      : { "@type": "Offer", priceCurrency: "KES", price: variants[0]?.price ?? p.price },
  };
  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="crumb" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li>{col && <li><Link href={`/collections/${col}`}>{collectionTitle(col)}</Link></li>}<li><span aria-current="page">{p.title}</span></li></ol></nav>
      <Suspense fallback={<div style={{ minHeight: 480 }} />}>
        <ProductView handle={p.handle} title={p.title} brand={brand} images={images} description={cleanHtml(p.description || "")} compareAt={p.compareAt}
          options={options} variants={variants} features={featuresOf(p.tags)} specs={specsOf(p.tags, brand)} bundle={acc.filter(a => a.firstVariant).slice(0, 2)}
          collectionHref={col ? `/collections/${col}` : "/collections/all"} />
      </Suspense>
      {acc.length > 0 && <section className="sec"><div className="sh"><h2>Accessories for this product</h2></div><Rail items={acc} label="Accessories" /></section>}
      {rel.length > 0 && <section className="sec"><div className="sh"><h2>You may also like</h2>{col && <Link href={`/collections/${col}`}>View all</Link>}</div><Rail items={rel} label="Related products" /></section>}
      <RecentlyViewed current={lean(p)} />
    </div>
  );
}
