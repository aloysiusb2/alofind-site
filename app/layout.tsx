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
          <a className="wa" href={site.whatsapp} aria-label="Chat with us on WhatsApp">Chat with us</a>
        </CartProvider>
      </body>
    </html>
  );
}
