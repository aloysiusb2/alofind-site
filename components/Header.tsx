"use client";
import Link from "next/link";
import { site } from "@/data/site";
import { useCart } from "./Cart";
export function Header() {
  const { count } = useCart();
  const bn = [...site.banner, ...site.banner];
  return (
    <>
      <div className="marquee"><div className="track">{bn.map((t, i) => <span key={i}>{i % 3 === 1 ? <b>{t}</b> : t}</span>)}{bn.map((t, i) => <span key={"b" + i}>{t}</span>)}</div></div>
      <header className="hd"><div className="page">
        <div className="row">
          <Link href="/" className="logo"><img src={site.logo} alt="Alofind" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} /></Link>
          <form className="search" action="/search"><input name="q" placeholder="What are you searching for?" aria-label="Search" /><button aria-label="Search">&#128269;</button></form>
          <div className="icons"><Link href="/cart">Cart{count > 0 && <span className="cartdot">{count}</span>}</Link></div>
        </div>
        <div className="mbtns"><a className="c" href={`tel:${site.tel}`}>{site.phone}</a><a className="w" href={site.whatsapp}>WhatsApp us</a></div>
      </div>
      <nav className="mn"><div className="page"><ul>{site.nav.map(n => <li key={n.href + n.label}><Link href={n.href}>{n.label}</Link></li>)}</ul></div></nav>
      </header>
    </>
  );
}
