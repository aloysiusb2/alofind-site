# Alofind site (staging)
Next.js storefront. Build: `npm install && npm run build`. Start: `npm start` (uses PORT).
Env (set in Render): NEXT_PUBLIC_SITE_URL, ORDER_WEBHOOK_URL (optional), NEXT_PUBLIC_INDEXABLE=true only at launch.
Catalogue: `python3 scripts/build_catalogue.py` rebuilds data/catalogue.json from scripts/products_export.csv.
See docs/TRACKER.md.
Note: the source CSV (scripts/products_export.csv) is intentionally NOT in this repo because it contains supplier cost prices.
