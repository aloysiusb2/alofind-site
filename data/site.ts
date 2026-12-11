export const CDN = "https://cdn.shopify.com/s/files/1/0749/3451/7932/files";
export const site = {
  name: "Alofind",
  phone: "0729 029 114",
  tel: "+254729029114",
  whatsapp: "https://wa.me/254729029114",
  email: "alofindcomputers@gmail.com",
  logo: `${CDN}/alofind-header-logo.jpg`,
  banner: ["☎ Call / WhatsApp 0729 029 114", "Monthly Deals & Discounts", "Flat 199 delivery charges"],
  deliveryFee: 199,
  nav: [
    { label: "Home", href: "/" },
    { label: "Phones", href: "/collections/phones" },
    { label: "Laptops & Computers", href: "/collections/all-laptops" },
    { label: "Apple", href: "/collections/apple-products" },
    { label: "Audio", href: "/collections/headphones-earbuds" },
    { label: "Gaming", href: "/collections/gaming-consoles" },
    { label: "Accessories", href: "/collections/accessories" },
    { label: "Phone Covers", href: "/collections/phone-covers" },
    { label: "Printers & Office", href: "/collections/printers" },
    { label: "Health Products", href: "/collections/health-products" },
  ],
  slides: [
    { eyebrow: "ALOFIND", title: "Smart Phones", href: "/collections/phones", image: `${CDN}/alofind-phone-slide-clean.png`, overlay: `${CDN}/samsung-galaxy-s24-slide.png` },
    { eyebrow: "SHOP ALOFIND", title: "Laptops & Computers", href: "/collections/all-laptops", image: "" },
    { eyebrow: "GAMING AT ALOFIND", title: "Gaming Laptops", href: "/collections/gaming-laptops", image: "" },
  ],
  brands: [
    ["Apple", "apple-products"], ["Samsung", "samsung-phones-ex-uk"], ["HP", "hp-laptops"], ["Lenovo", "lenovo-laptops"],
    ["Dell", "dell-laptops"], ["TECNO", "tecno-phones"], ["Infinix", "infinix-phones"], ["Xiaomi", "xiaomi-phones"],
    ["OPPO", "oppo-phones"], ["Vivo", "vivo-phones"],
  ] as [string, string][],
  benefits: ["Genuine products", "Delivery across Kenya", "Secure payments", "WhatsApp support", "Store pickup available where offered"],
  trust: [
    ["Genuine products", "Shop with confidence."], ["Delivery across Kenya", "Clear delivery options."],
    ["Secure payments", "Secure checkout."], ["WhatsApp support", "We are here to help."],
  ] as [string, string][],
  rails: [
    ["Smart Phones", "phones"], ["Laptops", "all-laptops"], ["Apple", "apple-products"], ["Audio", "headphones-earbuds"],
    ["Gaming", "gaming-consoles"], ["Accessories & Charging", "accessories"], ["Printers & Office", "printers"],
    ["iPhone", "iphone-boxed"], ["Infinix", "infinix-phones"], ["HP Laptops", "hp-laptops"], ["Lenovo Laptops", "lenovo-laptops"],
    ["Dell Laptops", "dell-laptops"], ["MacBooks", "macbooks"], ["Business Laptops", "business-laptops-kenya"],
    ["Budget Laptops", "student-laptops"], ["2-in-1 Laptops", "2-in-1-touch-laptops"], ["Earbuds", "earbuds"],
    ["Headphones", "headphones"], ["Smartwatches", "fitness-trackers"],
  ] as [string, string][],
  collectionTiles: [
    ["Phones", "phones"], ["Laptops", "all-laptops"], ["Apple Products", "apple-products"], ["Gaming Laptops", "gaming-laptops"],
    ["Headphones & Earbuds", "headphones-earbuds"], ["Phone Covers", "phone-covers"], ["Powerbanks & Chargers", "powerbanks-and-chargers"],
    ["Accessories", "accessories"], ["Budget Laptops", "student-laptops"], ["2-in-1 Laptops", "2-in-1-touch-laptops"],
    ["HP Laptops", "hp-laptops"], ["Dell Laptops", "dell-laptops"],
  ] as [string, string][],
  footer: {
    help: [["Contact Us", "/pages/contact-us"], ["About Alofind", "/pages/about-us"], ["Find Your Phone Cover", "/pages/find-your-cover"], ["Shop Laptops by Budget", "/pages/shop-laptops-by-budget"], ["Search Products", "/search"]],
    policies: [["Privacy Policy", "/policies/privacy-policy"], ["Contact Us", "/pages/contact-us"], ["About Us", "/pages/about-us"]],
    wide: [
      ["Wearables & Smart Devices", [["Smartwatches", "fitness-trackers"], ["Fitness Trackers", "fitness-trackers"], ["Apple Watch", "apple-watch"]]],
      ["Laptops & Tablets", [["Laptops", "all-laptops"], ["MacBooks", "macbooks"], ["iPads", "ipads"], ["2-in-1", "2-in-1-touch-laptops"]]],
      ["Home Appliances", [["Printers", "printers"], ["Accessories", "accessories"]]],
    ] as [string, [string, string][]][],
  },
};
export type Product = {
  handle: string; title: string; vendor?: string; price: number; compareAt?: number;
  image?: string; images?: string[]; collections: string[]; description?: string; variants?: { id: string; title: string; price: number; image?: string }[]; tags?: string[]; seoTitle?: string; seoDescription?: string;
};
