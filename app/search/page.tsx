import { Suspense } from "react";
import { catalogue } from "@/lib/catalogue";
import { leanAll, COLLECTION_TITLES, brandOf } from "@/lib/store";
import { CollectionView } from "@/components/CollectionView";
export const metadata = { title: "Search | Alofind Kenya", robots: { index: false } };
// Search matches every word in the title, brand or tags (so "hp i7" finds HP Core i7 laptops).
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams; const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hits = words.length ? catalogue.filter(p => { const hay = `${p.title} ${p.vendor || ""} ${brandOf(p)} ${(p.tags || []).join(" ")}`.toLowerCase(); return words.every(w => hay.includes(w)); }) : [];
  if (!words.length) return (<div className="page" style={{ padding: "32px 0 60px" }}><h1>Search</h1><form action="/search" className="search big" role="search"><label className="sr" htmlFor="q-s">Search products</label><input id="q-s" name="q" type="search" placeholder="Search phones, laptops, covers, brands…" autoFocus /><button className="btn">Search</button></form></div>);
  return (
    <Suspense fallback={<div className="page"><p className="muted" style={{ padding: 40 }}>Searching…</p></div>}>
      <CollectionView items={leanAll(hits)} handle="search" title={`Search results`} query={q} crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} catTitles={COLLECTION_TITLES} />
    </Suspense>
  );
}
