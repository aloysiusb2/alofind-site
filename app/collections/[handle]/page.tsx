import type { Metadata } from "next";
import { Suspense } from "react";
import { byCollection, catalogue } from "@/lib/catalogue";
import { leanAll, collectionTitle, COLLECTION_TITLES } from "@/lib/store";
import { CollectionView } from "@/components/CollectionView";

const DESCRIPTIONS: Record<string, string> = {
  "all": "Every product we sell, with delivery across Kenya.",
  "phones": "Genuine smart phones from Apple, Samsung, Infinix, Itel and more.",
  "all-laptops": "New and Ex-UK laptops for work, school and gaming, from HP, Lenovo, Dell, Apple and Microsoft.",
  "accessories": "Chargers, powerbanks, cables, covers and more for your phone and laptop.",
  "phone-covers": "Covers for iPhone and Samsung models. Choose your model and colour.",
  "headphones-earbuds": "Earbuds, headphones and speakers from JBL, Oraimo, Havit, Apple and more.",
};
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params; const t = collectionTitle(handle);
  return { title: `${t} | Alofind Kenya`, description: DESCRIPTIONS[handle] || `Shop ${t} at Alofind with delivery across Kenya.` };
}
export default async function Collection({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const items = leanAll(handle === "all" ? catalogue : byCollection(handle));
  const title = collectionTitle(handle);
  return (
    <Suspense fallback={<div className="page"><p className="muted" style={{ padding: 40 }}>Loading products…</p></div>}>
      <CollectionView items={items} handle={handle} title={title} description={DESCRIPTIONS[handle] || `Shop ${title} with delivery across Kenya. Pay on delivery.`}
        crumbs={[{ label: "Home", href: "/" }, ...(handle === "all" ? [] : [{ label: "All products", href: "/collections/all" }]), { label: title }]} catTitles={COLLECTION_TITLES} />
    </Suspense>
  );
}
