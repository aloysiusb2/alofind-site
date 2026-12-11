// Main navigation for the header mega-menu and the mobile drawer. Edit links here; both menus read this file.
// Brand links use the collection filters (?brand=…) so they always show real products.
export type NavLink = { label: string; href: string };
export type NavColumn = { title: string; links: NavLink[] };
export type NavItem = { label: string; href: string; columns?: NavColumn[]; promo?: { collection: string; title: string; text: string; cta: string; href: string } };

const b = (brand: string, col = "all") => `/collections/${col}?brand=${encodeURIComponent(brand)}`;

export const NAV: NavItem[] = [
  {
    label: "Phones", href: "/collections/phones",
    columns: [
      { title: "Shop phones", links: [{ label: "All smart phones", href: "/collections/phones" }, { label: "iPhone (boxed)", href: "/collections/iphone-boxed" }, { label: "Apple products", href: "/collections/apple-products" }, { label: "Phone deals", href: "/collections/phones?sale=1" }] },
      { title: "Popular brands", links: [{ label: "Apple", href: b("Apple", "phones") }, { label: "Samsung", href: b("Samsung", "phones") }, { label: "Infinix", href: b("Infinix", "phones") }, { label: "Itel", href: b("Itel", "phones") }, { label: "Xiaomi / Redmi", href: "/collections/phones?brand=Xiaomi&brand=Redmi" }] },
      { title: "For your phone", links: [{ label: "Phone covers", href: "/collections/phone-covers" }, { label: "Chargers & cables", href: "/collections/chargers" }, { label: "Powerbanks", href: "/collections/powerbanks" }, { label: "Earbuds", href: "/collections/earbuds" }] },
      { title: "Help", links: [{ label: "Find your phone cover", href: "/pages/find-your-cover" }, { label: "Contact us", href: "/pages/contact-us" }] },
    ],
    promo: { collection: "phones", title: "Smart phones", text: "Genuine phones with delivery across Kenya.", cta: "Shop phones", href: "/collections/phones" },
  },
  {
    label: "Laptops & Computers", href: "/collections/all-laptops",
    columns: [
      { title: "Shop by type", links: [{ label: "All laptops", href: "/collections/all-laptops" }, { label: "Business laptops", href: "/collections/business-laptops-kenya" }, { label: "Budget laptops", href: "/collections/student-laptops" }, { label: "2-in-1 & touch", href: "/collections/2-in-1-touch-laptops" }, { label: "Gaming laptops", href: "/collections/gaming-laptops" }, { label: "MacBooks", href: "/collections/macbooks" }, { label: "Computers & desktops", href: "/collections/computers" }] },
      { title: "Popular brands", links: [{ label: "HP", href: "/collections/hp-laptops" }, { label: "Lenovo", href: "/collections/lenovo-laptops" }, { label: "Dell", href: "/collections/dell-laptops" }, { label: "Apple MacBook", href: "/collections/macbooks" }, { label: "Microsoft Surface", href: b("Microsoft", "all-laptops") }] },
      { title: "Shop by price", links: [{ label: "Under KSh 30,000", href: "/collections/all-laptops?max=30000" }, { label: "KSh 30,000 – 50,000", href: "/collections/all-laptops?min=30000&max=50000" }, { label: "KSh 50,000 – 80,000", href: "/collections/all-laptops?min=50000&max=80000" }, { label: "Above KSh 80,000", href: "/collections/all-laptops?min=80000" }] },
      { title: "Shop by spec", links: [{ label: "Core i5", href: "/collections/all-laptops?feature=Core+i5" }, { label: "Core i7", href: "/collections/all-laptops?feature=Core+i7" }, { label: "Touchscreen", href: "/collections/all-laptops?feature=Touchscreen" }, { label: "Brand new", href: "/collections/all-laptops?feature=Brand+new" }, { label: "Laptop deals", href: "/collections/all-laptops?sale=1" }] },
    ],
    promo: { collection: "business-laptops-kenya", title: "Business laptops", text: "EliteBook, ThinkPad and Latitude for work and school.", cta: "Shop laptops", href: "/collections/business-laptops-kenya" },
  },
  {
    label: "Audio", href: "/collections/headphones-earbuds",
    columns: [
      { title: "Shop audio", links: [{ label: "All audio", href: "/collections/headphones-earbuds" }, { label: "Earbuds", href: "/collections/earbuds" }, { label: "Headphones", href: "/collections/headphones" }, { label: "Speakers", href: "/collections/speakers" }] },
      { title: "Popular brands", links: [{ label: "JBL", href: b("JBL") }, { label: "Oraimo", href: b("Oraimo", "headphones-earbuds") }, { label: "Havit", href: b("Havit") }, { label: "Apple AirPods", href: b("Apple", "headphones-earbuds") }] },
      { title: "Deals", links: [{ label: "Audio deals", href: "/collections/headphones-earbuds?sale=1" }, { label: "Wireless", href: "/collections/headphones-earbuds?feature=Wireless" }] },
    ],
    promo: { collection: "speakers", title: "Speakers", text: "Bluetooth speakers for home and on the go.", cta: "Shop speakers", href: "/collections/speakers" },
  },
  {
    label: "Gaming", href: "/collections/gaming-consoles",
    columns: [
      { title: "Shop gaming", links: [{ label: "Consoles, games & accessories", href: "/collections/gaming-consoles" }, { label: "Gaming laptops", href: "/collections/gaming-laptops" }] },
      { title: "Brands", links: [{ label: "PlayStation", href: b("PlayStation", "gaming-consoles") }, { label: "Microsoft Xbox", href: b("Microsoft", "gaming-consoles") }] },
    ],
    promo: { collection: "gaming-consoles", title: "Gaming", text: "Consoles, games and controllers.", cta: "Shop gaming", href: "/collections/gaming-consoles" },
  },
  {
    label: "Accessories", href: "/collections/accessories",
    columns: [
      { title: "Charging", links: [{ label: "Powerbanks & chargers", href: "/collections/powerbanks-and-chargers" }, { label: "Powerbanks", href: "/collections/powerbanks" }, { label: "Chargers & cables", href: "/collections/chargers" }, { label: "USB-C", href: "/collections/accessories?feature=USB-C" }] },
      { title: "Phone & computer", links: [{ label: "Phone covers", href: "/collections/phone-covers" }, { label: "MagSafe", href: "/collections/accessories?feature=MagSafe" }, { label: "Computer accessories", href: "/collections/computers" }, { label: "Smartwatches", href: "/collections/fitness-trackers" }] },
      { title: "Popular brands", links: [{ label: "Oraimo", href: b("Oraimo", "accessories") }, { label: "Anker", href: b("Anker", "accessories") }, { label: "SanDisk", href: b("SanDisk") }, { label: "Apple", href: b("Apple", "accessories") }] },
    ],
    promo: { collection: "powerbanks-and-chargers", title: "Never run out of charge", text: "Powerbanks, fast chargers and cables.", cta: "Shop charging", href: "/collections/powerbanks-and-chargers" },
  },
  { label: "Phone Covers", href: "/collections/phone-covers" },
  { label: "Smartwatches", href: "/collections/fitness-trackers" },
  { label: "Printers & Office", href: "/collections/printers" },
  { label: "Health Products", href: "/collections/health-products" },
  { label: "Deals", href: "/collections/all?sale=1" },
];
