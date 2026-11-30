import Link from "next/link";
import { site } from "@/data/site";
export default async function Thanks({ searchParams }: { searchParams: Promise<{ o?: string }> }) {
  const { o } = await searchParams;
  return (<div className="page" style={{ padding: "48px 0" }}><h2>Thank you, your order is received</h2><p>Order <b>{o}</b>. We will confirm on WhatsApp shortly.</p>
    <p><a className="btn" href={`${site.whatsapp}?text=${encodeURIComponent("Hi, my order is " + (o || ""))}`}>Chat on WhatsApp</a> <Link className="btn sec2" href="/">Continue shopping</Link></p></div>);
}
