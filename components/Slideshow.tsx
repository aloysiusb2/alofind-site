"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
export function Slideshow() {
  const [a, setA] = useState(0); const [paused, setPaused] = useState(false); const tx = useRef(0); const n = site.slides.length;
  useEffect(() => { if (paused) return; const t = setInterval(() => setA(x => (x + 1) % n), 4500); return () => clearInterval(t); }, [paused, n]);
  return (
    <section className="ss" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={e => { tx.current = e.touches[0].clientX; }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - tx.current; if (Math.abs(d) > 45) setA(x => (x + (d < 0 ? 1 : n - 1)) % n); }}>
      <div className="vp">
        {site.slides.map((s, i) => (
          <Link key={s.title} href={s.href} className={"sl" + (i === a ? " on" : "")} aria-hidden={i !== a} tabIndex={-1}>
            {s.image ? <img className="bg" src={s.image} alt={s.title} loading={i === 0 ? "eager" : "lazy"} /> : <span className="bgfill" />}
            {s.overlay && <img className="ov" src={s.overlay} alt="" />}
            <span className="shade" />
            <span className="ct"><span className="ey">{s.eyebrow}</span><span className="ti">{s.title}</span><span className="bt">SHOP NOW</span></span>
          </Link>
        ))}
        <button className="ar pv" aria-label="Previous slide" onClick={() => setA((a + n - 1) % n)}>&#8249;</button>
        <button className="ar nx" aria-label="Next slide" onClick={() => setA((a + 1) % n)}>&#8250;</button>
        <div className="dots">{site.slides.map((_, i) => <button key={i} className={i === a ? "on" : ""} aria-label={`Show slide ${i + 1}`} onClick={() => setA(i)} />)}</div>
      </div>
    </section>
  );
}
