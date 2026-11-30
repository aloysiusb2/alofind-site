import { Product } from "@/data/site";
import raw from "@/data/catalogue.json";
export const catalogue = raw as Product[];
export const byCollection = (h: string) => catalogue.filter(p => p.collections.includes(h));
export const byHandle = (h: string) => catalogue.find(p => p.handle === h);
export const deals = () => catalogue.filter(p => p.compareAt && p.compareAt > p.price);
export const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
