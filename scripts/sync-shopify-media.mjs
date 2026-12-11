#!/usr/bin/env node
// Pull product photos (in Shopify's order) and per-variant photos from the Alofind Shopify store
// into data/catalogue.json, and print an image health report.
//
//   SHOPIFY_STORE=alofind.myshopify.com SHOPIFY_ADMIN_TOKEN=... node scripts/sync-shopify-media.mjs          # report only
//   SHOPIFY_STORE=alofind.myshopify.com SHOPIFY_ADMIN_TOKEN=... node scripts/sync-shopify-media.mjs --write  # also update the catalogue
//
// Needs a custom-app Admin API token with read_products. The token is read from the environment only;
// never commit it. Only image fields are changed: prices, titles and everything else are left alone.
import { readFileSync, writeFileSync } from "node:fs";

const STORE = process.env.SHOPIFY_STORE, TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
if (!STORE || !TOKEN) { console.error("Set SHOPIFY_STORE and SHOPIFY_ADMIN_TOKEN."); process.exit(1); }
const WRITE = process.argv.includes("--write");
const FILE = new URL("../data/catalogue.json", import.meta.url);
const LOW_RES = 600; // shorter side in px; below this the product page gallery looks soft

const Q = `query($after: String) { products(first: 50, after: $after) { pageInfo { hasNextPage endCursor } nodes {
  handle media(first: 50) { nodes { ... on MediaImage { image { url width height } } } }
  variants(first: 250) { nodes { title media(first: 1) { nodes { ... on MediaImage { image { url } } } } } } } } }`;
async function gql(variables) {
  const r = await fetch(`https://${STORE}/admin/api/2025-01/graphql.json`, { method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN }, body: JSON.stringify({ query: Q, variables }) });
  const j = await r.json(); if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors || r.status)); return j.data;
}

const shop = new Map(); let after = null;
do { const d = await gql({ after }); for (const p of d.products.nodes) shop.set(p.handle, p); after = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null; } while (after);

const cat = JSON.parse(readFileSync(FILE, "utf8"));
const base = u => u.split("?")[0];
const report = { products: cat.length, notInShopify: [], noImage: [], lowRes: [], extreme: [], sharedAcrossProducts: [], imagesAdded: 0, variantImages: 0 };
const owners = new Map();
for (const p of cat) {
  const s = shop.get(p.handle); if (!s) { report.notInShopify.push(p.handle); continue; }
  const imgs = s.media.nodes.map(m => m.image).filter(Boolean);
  if (!imgs.length) report.noImage.push(p.handle);
  for (const im of imgs) {
    if (Math.min(im.width, im.height) < LOW_RES) report.lowRes.push(`${p.handle}: ${im.width}x${im.height}`);
    if (im.width / im.height > 1.6 || im.height / im.width > 1.6) report.extreme.push(`${p.handle}: ${im.width}x${im.height}`);
    (owners.get(base(im.url)) || owners.set(base(im.url), new Set()).get(base(im.url))).add(p.handle);
  }
  const before = (p.images || []).length;
  if (imgs.length) { p.image = imgs[0].url; p.images = imgs.map(i => i.url); report.imagesAdded += Math.max(0, imgs.length - before); }
  const vByTitle = new Map(s.variants.nodes.map(v => [v.title, v.media.nodes[0]?.image?.url]));
  for (const v of p.variants || []) { const u = vByTitle.get(v.title); if (u) { v.image = u; report.variantImages++; } else delete v.image; }
}
for (const [u, hs] of owners) if (hs.size > 1) report.sharedAcrossProducts.push(`${u.split("/").pop()} → ${[...hs].join(", ")}`);
console.log(JSON.stringify({ ...report, notInShopify: report.notInShopify.length, noImage: report.noImage, lowRes: report.lowRes.length, lowResSample: report.lowRes.slice(0, 20), extreme: report.extreme, sharedAcrossProducts: report.sharedAcrossProducts }, null, 1));
if (WRITE) { writeFileSync(FILE, JSON.stringify(cat)); console.log("catalogue.json updated (image fields only)."); } else console.log("Report only. Add --write to update catalogue.json.");
