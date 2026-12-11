"use client";
// Small shared pieces: icons, and one overlay helper used by every drawer and popup
// (Escape closes, page scroll is locked, focus moves in and comes back, Tab stays inside).
import { useEffect, useRef, RefObject } from "react";

type IP = { size?: number; className?: string };
const svg = (d: React.ReactNode, { size = 22, className }: IP) =>
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}</svg>;
export const IconSearch = (p: IP) => svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, p);
export const IconCart = (p: IP) => svg(<><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" /><circle cx="10" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></>, p);
export const IconUser = (p: IP) => svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>, p);
export const IconMenu = (p: IP) => svg(<><path d="M3 6h18M3 12h18M3 18h18" /></>, p);
export const IconClose = (p: IP) => svg(<><path d="M6 6l12 12M18 6 6 18" /></>, p);
export const IconChevron = (p: IP & { dir?: "down" | "left" | "right" | "up" }) =>
  svg(<path d={p.dir === "left" ? "m15 6-6 6 6 6" : p.dir === "right" ? "m9 6 6 6-6 6" : p.dir === "up" ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />, p);
export const IconFilter = (p: IP) => svg(<><path d="M4 6h16M7 12h10M10 18h4" /></>, p);
export const IconGrid = (p: IP) => svg(<><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></>, p);
export const IconList = (p: IP) => svg(<><rect x="4" y="5" width="5" height="5" /><path d="M12 7h8" /><rect x="4" y="14" width="5" height="5" /><path d="M12 16h8" /></>, p);
export const IconTruck = (p: IP) => svg(<><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></>, p);
export const IconShield = (p: IP) => svg(<><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" /><path d="m9 12 2 2 4-4" /></>, p);
export const IconChat = (p: IP) => svg(<><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></>, p);
export const IconReturn = (p: IP) => svg(<><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></>, p);
export const IconZoom = (p: IP) => svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></>, p);
export const IconPhone = (p: IP) => svg(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />, p);

let locks = 0;
/** Escape to close, scroll lock, focus in on open and back on close, Tab kept inside the panel. */
export function useOverlay(open: boolean, onClose: () => void, panel: RefObject<HTMLElement | null>) {
  const back = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement as HTMLElement;
    locks++; document.documentElement.classList.add("lock");
    const t = setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>("[data-autofocus]") || panel.current?.querySelector<HTMLElement>("button, a, input, select, textarea");
      el?.focus();
    }, 30);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "Tab" && panel.current) {
        const f = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex='0']")].filter(x => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      clearTimeout(t); document.removeEventListener("keydown", key);
      locks = Math.max(0, locks - 1); if (!locks) document.documentElement.classList.remove("lock");
      back.current?.focus?.();
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Product image with a branded fallback when the photo is missing or fails to load. */
// an image that already failed before the page became interactive never fires onError, so check on mount too
const failImg = (el: HTMLImageElement) => { el.style.display = "none"; el.parentElement?.classList.add("noimg"); };
export const checkBroken = (fail: (el: HTMLImageElement) => void) => (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) fail(el); };
const checkImg = checkBroken(failImg);
// Shopify's image CDN resizes on request (?width=): send phones small files instead of 1,500px originals.
const WIDTHS = [160, 320, 480, 640, 960, 1280, 1800];
const isShopify = (u: string) => /^https:\/\/cdn\.shopify\.com\/s\/files\//.test(u);
export const sized = (u: string, w: number) => isShopify(u) ? u + (u.includes("?") ? "&" : "?") + "width=" + w : u;
export const srcSetFor = (u: string, max = 1800) => isShopify(u) ? WIDTHS.filter(w => w <= max).map(w => `${sized(u, w)} ${w}w`).join(", ") : undefined;
export function Img({ src, alt, className, eager, sizes = "(max-width: 767px) 50vw, 320px", max }: { src?: string; alt: string; className?: string; eager?: boolean; sizes?: string; max?: number }) {
  return src
    ? <img ref={checkImg} src={sized(src, Math.min(max || 960, 960))} srcSet={srcSetFor(src, max)} sizes={srcSetFor(src) ? sizes : undefined} alt={alt} className={className}
        loading={eager ? "eager" : "lazy"} decoding="async" onError={e => failImg(e.currentTarget)} />
    : <span className="noimg-fill" role="img" aria-label={`${alt} (photo coming soon)`}><span>Alofind</span></span>;
}
