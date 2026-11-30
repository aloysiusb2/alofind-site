import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { site } from "@/data/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://alofind.co.ke";
  const cols = [...new Set([...site.collectionTiles.map(c => c[1]), ...site.rails.map(r => r[1])])];
  return [{ url: base }, ...cols.map(h => ({ url: `${base}/collections/${h}` })), ...catalogue.map(p => ({ url: `${base}/products/${p.handle}` }))];
}
