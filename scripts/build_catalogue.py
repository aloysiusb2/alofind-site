"""Build data/catalogue.json from the Shopify products CSV. Run: python3 scripts/build_catalogue.py"""
import csv, json, re
rows = list(csv.DictReader(open('scripts/products_export.csv', encoding='utf-8-sig')))
prods = {}
for r in rows:
    h = r['Handle']
    if r['Title']:
        prods[h] = dict(r=r, variants=[], images=[])
    if h not in prods: continue
    P = prods[h]
    if r['Variant Price']:
        P['variants'].append(dict(id=r['Variant SKU'] or f"{h}-{len(P['variants'])}", title=' / '.join(v for v in (r['Option1 Value'], r['Option2 Value'], r['Option3 Value']) if v and v != 'Default Title') or 'Default',
            price=float(r['Variant Price']), compareAt=float(r['Variant Compare At Price']) if r['Variant Compare At Price'] else None))
    if r['Image Src'] and r['Image Src'] not in P['images']: P['images'].append(r['Image Src'])

def has(s, *k): s = s.lower(); return any(x in s for x in k)
def cols(r):
    t, tags, title, v = r['Type'], r['Tags'], r['Title'], r['Vendor']
    all_ = f"{t} | {tags} | {title} | {v}"
    c = set()
    lap = has(t, 'laptop') and not has(t, 'battery', 'charger', 'upgrade', 'accessor') or has(tags, 'laptop kenya') and has(t, 'laptop')
    if has(t, 'macbook'): lap = True
    if lap: c |= {'all-laptops'}
    if lap and has(all_, 'hp'): pass
    if lap and v.lower() == 'hp': c.add('hp-laptops')
    if lap and v.lower() == 'lenovo': c.add('lenovo-laptops')
    if lap and v.lower() == 'dell': c.add('dell-laptops')
    if lap and has(tags, '2-in-1', 'x360', 'touchscreen', 'yoga'): c.add('2-in-1-touch-laptops')
    if lap and has(tags + title, 'business', 'elitebook', 'thinkpad', 'latitude'): c.add('business-laptops-kenya')
    if has(t + tags, 'gaming laptop') or (lap and has(title, 'gaming', 'rtx', 'gtx')): c.add('gaming-laptops')
    if lap and r['Variant Price'] and float(r['Variant Price']) <= 35000: c.add('student-laptops')
    if has(t, 'macbook') or has(title, 'macbook'): c.add('macbooks')
    if v == 'Apple' or has(title, 'iphone', 'macbook', 'ipad', 'airpods', 'apple'): c.add('apple-products')
    if has(t, 'phone') and not has(t, 'case', 'cover', 'holder', 'accessor') or t in ('Smartphone', 'Phone'): c.add('phones')
    if c & {'phones'} and has(title, 'iphone'): c.add('iphone-boxed')
    if c & {'phones'} and v.lower() == 'infinix': c.add('infinix-phones')
    if has(t, 'cover', 'case') or has(tags, 'phone cover'): c.add('phone-covers')
    if has(t, 'earbud', 'earphone', 'neckband', 'pods'): c.update({'earbuds', 'headphones-earbuds'})
    if has(t, 'headphone'): c.update({'headphones', 'headphones-earbuds'})
    if has(t, 'speaker'): c.add('speakers')
    if has(t, 'power bank', 'powerbank'): c.update({'powerbanks', 'powerbanks-and-chargers'})
    if has(t, 'charger', 'cable'): c.update({'chargers', 'powerbanks-and-chargers'})
    if has(t, 'smartwatch', 'smart watch', 'fitness tracker', 'strap'): c.add('fitness-trackers')
    if has(t, 'printer'): c.add('printers')
    if has(t, 'video game', 'console') or has(tags, 'gaming', 'playstation', 'xbox', 'nintendo') or v == 'PlayStation': c.update({'gaming-consoles'})
    if has(t, 'accessor', 'keyboard', 'mouse', 'microsd', 'memory card', 'extension', 'stylus', 'battery', 'combo', 'strap'): c.add('accessories')
    if c & {'phone-covers', 'chargers', 'earbuds', 'headphones', 'fitness-trackers'}: c.add('accessories')
    if v == 'Forever Living Products' or has(tags, 'health products', 'nutritional'): c.update({'health-products', 'forever-living'})
    if has(t, 'monitor', 'desktop', 'mini pc', 'tablet'): c.add('computers')
    return sorted(c)

out = []
for h, P in prods.items():
    r = P['r']
    if r['Status'] != 'active' or r['Published'] != 'true' or not P['variants']: continue
    vs = P['variants']; lo = min(vs, key=lambda x: x['price'])
    comp = lo['compareAt'] if lo['compareAt'] and lo['compareAt'] > lo['price'] else None
    out.append(dict(handle=h, title=r['Title'], vendor=r['Vendor'], price=int(lo['price']), compareAt=int(comp) if comp else None,
        image=P['images'][0] if P['images'] else None, images=P['images'][:8], collections=cols(r), tags=[t for t in r['Tags'].split(', ') if t][:12],
        description=re.sub(r'<script.*?</script>', '', r['Body (HTML)'] or '', flags=re.S)[:4000],
        variants=[dict(id=v['id'], title=v['title'], price=int(v['price'])) for v in vs][:60],
        seoTitle=r['SEO Title'], seoDescription=r['SEO Description']))
json.dump(out, open('data/catalogue.json', 'w'), separators=(',', ':'))
from collections import Counter
cc = Counter(c for p in out for c in p['collections'])
print(len(out), 'products;', sum(1 for p in out if not p['collections']), 'uncategorised;', sum(1 for p in out if not p['image']), 'no image;', sum(1 for p in out if p['compareAt']), 'deals')
print(cc.most_common(40))
