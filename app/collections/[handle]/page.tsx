import type { Metadata } from "next";
import { byCollection, catalogue } from "@/lib/catalogue";
import { Grid } from "@/components/ProductCard";
const title = (h: string) => h.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params; return { title: `${title(handle)} | Alofind Kenya`, description: `Shop ${title(handle)} at Alofind with delivery across Kenya.` };
}
export default async function Collection({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ sort?: string }> }) {
  const { handle } = await params; const { sort } = await searchParams;
  let items = handle === "all" ? catalogue : byCollection(handle);
  if (sort === "price-asc") items = [...items].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") items = [...items].sort((a, b) => b.price - a.price);
  return (<div className="page"><div className="crumb">Home / {title(handle)}</div>
    <div className="sh" style={{ marginTop: 16 }}><h2>{title(handle)}</h2>
      <form><select name="sort" defaultValue={sort || ""} style={{ padding: 8 }}><option value="">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select> <button className="btn sec2" style={{ padding: "8px 14px" }}>Sort</button></form></div>
    <Grid items={items} /></div>);
}
