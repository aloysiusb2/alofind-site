import Link from "next/link";
import { site } from "@/data/site";
export function Footer() {
  return (
    <footer className="ft"><div className="page">
      <div className="g5">
        <div><h4>Contact Us</h4><a href={`tel:${site.tel}`}>Phone: {site.phone}</a><a href={site.whatsapp}>Available 24/7 via chat: Chat With US</a><a href={`mailto:${site.email}`}>{site.email}</a></div>
        <div><h4>Help Info</h4>{site.footer.help.map(([l, h]) => <Link key={l} href={h}>{l}</Link>)}</div>
        <div><h4>Trending Collections</h4>{site.collectionTiles.slice(0, 6).map(([l, h]) => <Link key={h} href={`/collections/${h}`}>{l}</Link>)}</div>
        <div><h4>Our Policies</h4>{site.footer.policies.map(([l, h]) => <Link key={l} href={h}>{l}</Link>)}</div>
        <div><h4>Get exclusive Offers and Updates</h4><p>Join our Newsletter for Exclusive Tech Deals, Appliance Care Tips &amp; Early Access to Offers &amp; Deals.</p><form className="nl" action="/api/newsletter" method="post"><input type="email" name="email" placeholder="Email" required /><button>Join</button></form></div>
      </div>
      <div className="wide">{site.footer.wide.map(([t, ls]) => <div key={t}><h4>{t}</h4>{ls.map(([l, h]) => <Link key={l} href={`/collections/${h}`}>{l}</Link>)}</div>)}</div>
      <div className="sub"><span>&copy; 2026 Alofind</span><span>Visa &middot; Mastercard &middot; Diners Club &middot; PayPal &middot; American Express</span></div>
    </div></footer>
  );
}
