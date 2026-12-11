// Information pages, copied from the Alofind Shopify store (data/pages.json); links point to this site's routes.
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import pages from "@/data/pages.json";
import { cleanHtml } from "@/lib/store";
const P = pages as Record<string, { title: string; html: string }>;
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const p = P[(await params).handle]; return p ? { title: `${p.title} | Alofind Kenya` } : {};
}
export default async function Page({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params; const p = P[handle]; if (!p) notFound();
  return (<div className="page infopage">{!/<h1[\s>]/i.test(p.html) && <h1>{p.title}</h1>}<div className="rte" dangerouslySetInnerHTML={{ __html: cleanHtml(p.html) }} /></div>);
}
