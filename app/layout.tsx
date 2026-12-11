import "./globals.css";
import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/Cart";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { site } from "@/data/site";
import { NAV } from "@/data/nav";
import { byCollection, catalogue } from "@/lib/catalogue";
import { lean } from "@/lib/store";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alofind.co.ke"),
  title: "Alofind | Phones, Laptops & Electronics in Kenya",
  description: "Genuine phones, laptops, gaming, audio and accessories with delivery across Kenya.",
  robots: process.env.NEXT_PUBLIC_INDEXABLE === "true" ? { index: true, follow: true } : { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

// Menu promo pictures come from real products in each collection; cart suggestions are low-cost add-ons.
const nav = NAV.map(n => n.promo ? { ...n, promoImage: byCollection(n.promo.collection).find(p => p.image)?.image } : n);
const suggestions = catalogue.filter(p => p.image && (p.variants || []).length <= 1 && p.price <= 3000 && p.collections.some(c => ["chargers", "powerbanks", "earbuds"].includes(c))).slice(0, 8).map(p => lean(p));

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://cdn.shopify.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Inter:wght@500;600;700&display=swap" />
      </head>
      <body>
        <CartProvider>
          <Header nav={nav} />
          <main id="content" tabIndex={-1}>{children}</main>
          <Footer />
          <CartDrawer suggestions={suggestions} />
          <a className="wa" href={site.whatsapp} aria-label="Chat with us on WhatsApp"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.2-.2Z"/></svg><span>Chat with us</span></a>
        </CartProvider>
      </body>
    </html>
  );
}
