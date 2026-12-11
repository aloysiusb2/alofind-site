"use client";
// Sticky header: announcement bar, logo, big search, account, cart (opens the drawer), desktop mega-menu,
// and the mobile slide-out menu. Both menus read data/nav.ts.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { NavItem } from "@/data/nav";
import { useCart } from "./Cart";
import { IconCart, IconChevron, IconClose, IconMenu, IconSearch, IconUser, IconChat, IconPhone, Img, useOverlay, checkBroken } from "./ui";

export type NavWithPromo = NavItem & { promoImage?: string };

const logoFail = (el: HTMLImageElement) => { el.style.display = "none"; el.nextElementSibling?.removeAttribute("hidden"); };
const logoCheck = checkBroken(logoFail);
export function Header({ nav }: { nav: NavWithPromo[] }) {
  const { count, setOpen: openCart, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [acct, setAcct] = useState(false);
  const pathname = usePathname();
  const hdr = useRef<HTMLElement>(null);
  const topBtns = useRef<(HTMLButtonElement | HTMLAnchorElement | null)[]>([]);
  const openT = useRef<ReturnType<typeof setTimeout>>(undefined); const closeT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bn = [...site.banner, ...site.banner];

  useEffect(() => { const f = () => setScrolled(window.scrollY > 40); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setMenu(null); setMobile(false); setAcct(false); }, [pathname]);
  // close the mega-menu / account popup on outside click or Escape
  useEffect(() => {
    if (menu === null && !acct) return;
    const down = (e: MouseEvent) => { if (hdr.current && !hdr.current.contains(e.target as Node)) { setMenu(null); setAcct(false); } };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { const m = menu; setMenu(null); setAcct(false); if (m !== null) topBtns.current[m]?.focus(); } };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [menu, acct]);

  const hoverOpen = (i: number) => { clearTimeout(closeT.current); openT.current = setTimeout(() => setMenu(i), menu === null ? 90 : 0); };
  const hoverClose = () => { clearTimeout(openT.current); closeT.current = setTimeout(() => setMenu(null), 180); };
  const keepOpen = () => clearTimeout(closeT.current);
  const focusFirstLink = (i: number) => setTimeout(() => document.querySelector<HTMLAnchorElement>(`#mega-${i} a`)?.focus(), 20);
  const onTopKey = (e: React.KeyboardEvent, i: number, hasMenu: boolean) => {
    const n = nav.length;
    if (e.key === "ArrowRight") { e.preventDefault(); topBtns.current[(i + 1) % n]?.focus(); if (menu !== null) setMenu(nav[(i + 1) % n].columns ? (i + 1) % n : null); }
    if (e.key === "ArrowLeft") { e.preventDefault(); topBtns.current[(i + n - 1) % n]?.focus(); if (menu !== null) setMenu(nav[(i + n - 1) % n].columns ? (i + n - 1) % n : null); }
    if (hasMenu && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); setMenu(i); focusFirstLink(i); }
  };
  const onPanelKey = (e: React.KeyboardEvent, i: number) => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>(`#mega-${i} a`)]; const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown") { e.preventDefault(); links[(at + 1) % links.length]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); if (at <= 0) topBtns.current[i]?.focus(); else links[at - 1]?.focus(); }
  };

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <div className="announce" role="region" aria-label="Announcements"><div className="track">{bn.map((t, i) => <span key={i}>{i % 3 === 1 ? <b>{t}</b> : t}</span>)}{bn.map((t, i) => <span key={"b" + i} aria-hidden="true">{t}</span>)}</div></div>
      <header ref={hdr} className={"hd" + (scrolled ? " scrolled" : "")}>
        <div className="page row">
          <button className="hbtn mob" aria-label="Open menu" aria-expanded={mobile} aria-controls="mnav" onClick={() => setMobile(true)}><IconMenu /></button>
          <Link href="/" className="logo" aria-label="Alofind home"><img ref={logoCheck} src={site.logo} alt="Alofind" onError={e => logoFail(e.currentTarget)} /><span className="txt" hidden>Alo<i>find</i></span></Link>
          <form className="search" action="/search" role="search">
            <label className="sr" htmlFor="q-top">Search products</label>
            <input id="q-top" name="q" type="search" placeholder="Search phones, laptops, covers, brands…" autoComplete="off" />
            <button aria-label="Search"><IconSearch size={20} /></button>
          </form>
          <div className="icons">
            <div className="acct">
              <button className="hbtn" aria-label="Account and help" aria-expanded={acct} aria-haspopup="true" onClick={() => setAcct(a => !a)}><IconUser /><span className="lbl">Account</span></button>
              {acct && <div className="acct-pop" role="menu">
                <p className="muted">Shopping without an account: order as a guest and we confirm on WhatsApp.</p>
                <a role="menuitem" href={`${site.whatsapp}?text=${encodeURIComponent("Hi Alofind, I want to track my order")}`}><IconChat size={18} />Track my order</a>
                <a role="menuitem" href={`tel:${site.tel}`}><IconPhone size={18} />Call {site.phone}</a>
                <Link role="menuitem" href="/pages/contact-us">Contact us</Link>
              </div>}
            </div>
            <button className="hbtn cartbtn" aria-label={`Open cart, ${ready ? count : 0} item${count === 1 ? "" : "s"}`} onClick={() => openCart(true)}>
              <IconCart /><span className="lbl">Cart</span>{ready && count > 0 && <span className="cartdot" aria-hidden="true">{count > 99 ? "99+" : count}</span>}
            </button>
          </div>
        </div>
        <nav className="mn" aria-label="Main">
          <div className="page"><ul className="top" onMouseLeave={hoverClose}>
            {nav.map((n, i) => (
              <li key={n.label} className={menu === i ? "open" : ""} onMouseEnter={() => n.columns ? hoverOpen(i) : hoverClose()}>
                {n.columns
                  ? <button ref={el => { topBtns.current[i] = el; }} aria-expanded={menu === i} aria-controls={`mega-${i}`} className={pathname?.startsWith(n.href) ? "cur" : ""}
                      onClick={() => setMenu(menu === i ? null : i)} onKeyDown={e => onTopKey(e, i, true)}>{n.label}<IconChevron size={14} /></button>
                  : <Link ref={el => { topBtns.current[i] = el; }} href={n.href} className={(n.label === "Deals" ? "deal " : "") + (pathname === n.href ? "cur" : "")} onKeyDown={e => onTopKey(e, i, false)}>{n.label}</Link>}
              </li>
            ))}
          </ul></div>
          {nav.map((n, i) => n.columns && (
            <div key={n.label} id={`mega-${i}`} className={"mega" + (menu === i ? " on" : "")} hidden={menu !== i} onMouseEnter={keepOpen} onMouseLeave={hoverClose} onKeyDown={e => onPanelKey(e, i)}>
              <div className="page mega-in">
                <div className="mcols">{n.columns.map(c => (
                  <div key={c.title}><p className="mh">{c.title}</p><ul>{c.links.map(l => <li key={l.href + l.label}><Link href={l.href} onClick={() => setMenu(null)}>{l.label}</Link></li>)}</ul></div>
                ))}<div><Link className="mall" href={n.href} onClick={() => setMenu(null)}>View all {n.label} <IconChevron dir="right" size={14} /></Link></div></div>
                {n.promo && <Link className="mpromo" href={n.promo.href} onClick={() => setMenu(null)}>
                  <span className="mpi"><Img src={n.promoImage} alt={n.promo.title} sizes="300px" max={640} /></span>
                  <span className="mpt"><b>{n.promo.title}</b><span>{n.promo.text}</span><span className="btn sm">{n.promo.cta}</span></span>
                </Link>}
              </div>
            </div>
          ))}
        </nav>
      </header>
      <MobileNav open={mobile} onClose={() => setMobile(false)} nav={nav} />
      <div className={"scrim" + (menu !== null ? " on" : "")} aria-hidden="true" />
    </>
  );
}

function MobileNav({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavWithPromo[] }) {
  const panel = useRef<HTMLDivElement>(null); const [sec, setSec] = useState<number | null>(null);
  const { setOpen: openCart, count } = useCart();
  useOverlay(open, onClose, panel);
  return (
    <div className={"drawer-wrap" + (open ? " on" : "")} aria-hidden={!open}>
      <div className="backdrop" onClick={onClose} />
      <div ref={panel} id="mnav" className="drawer left" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="dh"><b>Menu</b><button className="hbtn" aria-label="Close menu" onClick={onClose}><IconClose /></button></div>
        <form className="search in-drawer" action="/search" role="search" onSubmit={onClose}>
          <label className="sr" htmlFor="q-m">Search products</label><input id="q-m" name="q" type="search" placeholder="Search products" data-autofocus />
          <button aria-label="Search"><IconSearch size={20} /></button>
        </form>
        <ul className="acc">
          {nav.map((n, i) => n.columns ? (
            <li key={n.label}>
              <button className="acc-h" aria-expanded={sec === i} aria-controls={`m-sec-${i}`} onClick={() => setSec(sec === i ? null : i)}>{n.label}<IconChevron size={18} dir={sec === i ? "up" : "down"} /></button>
              <div id={`m-sec-${i}`} className="acc-b" hidden={sec !== i}>
                <Link href={n.href} className="acc-all" onClick={onClose}>All {n.label}</Link>
                {n.columns.map(c => <div key={c.title}><p className="mh">{c.title}</p>{c.links.map(l => <Link key={l.href + l.label} href={l.href} onClick={onClose}>{l.label}</Link>)}</div>)}
              </div>
            </li>
          ) : <li key={n.label}><Link className={"acc-h" + (n.label === "Deals" ? " deal" : "")} href={n.href} onClick={onClose}>{n.label}</Link></li>)}
        </ul>
        <div className="dfoot">
          <button className="btn" onClick={() => { onClose(); openCart(true); }}>View cart{count ? ` (${count})` : ""}</button>
          <a className="btn sec2" href={`${site.whatsapp}?text=${encodeURIComponent("Hi Alofind, I want to track my order")}`}>Track my order</a>
          <a className="dlink" href={`tel:${site.tel}`}><IconPhone size={18} />{site.phone}</a>
          <a className="dlink" href={site.whatsapp}><IconChat size={18} />WhatsApp us</a>
        </div>
      </div>
    </div>
  );
}
