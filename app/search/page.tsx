import { catalogue } from "@/lib/catalogue";
import { Grid } from "@/components/ProductCard";
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams; const s = q.toLowerCase().trim();
  const items = s ? catalogue.filter(p => (p.title + " " + (p.vendor || "")).toLowerCase().includes(s)) : [];
  return (<div className="page"><div className="sh" style={{ marginTop: 24 }}><h2>{s ? `Results for "${q}"` : "Search"}</h2></div>{s ? <Grid items={items} /> : <p className="empty">Type something in the search box.</p>}</div>);
}
