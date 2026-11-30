import Link from "next/link";
import { Product } from "@/data/site";
import { money } from "@/lib/catalogue";
export function ProductCard({ p, deal }: { p: Product; deal?: boolean }) {
  return (
    <Link href={`/products/${p.handle}`} className="card">
      <div className="im">{p.image ? <img src={p.image} alt={p.title} loading="lazy" /> : <span>No image</span>}{deal && <span className="badge">DEAL</span>}</div>
      <div className="bd">{p.vendor && <small>{p.vendor}</small>}<h3>{p.title}</h3>
        <div><span className="pr">{money(p.price)}</span>{p.compareAt && p.compareAt > p.price ? <span className="was">{money(p.compareAt)}</span> : null}</div>
        <div className="stock">&#9679; In stock</div></div>
    </Link>
  );
}
export function Grid({ items, deal }: { items: Product[]; deal?: boolean }) {
  if (!items.length) return <div className="empty">Products appear here once the catalogue is imported.</div>;
  return <div className="grid">{items.map(p => <ProductCard key={p.handle} p={p} deal={deal} />)}</div>;
}
export function Rail({ items }: { items: Product[] }) {
  if (!items.length) return null;
  return <div className="rail">{items.map(p => <ProductCard key={p.handle} p={p} />)}</div>;
}
