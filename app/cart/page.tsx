"use client";
import Link from "next/link";
import { useCart } from "@/components/Cart";
import { money } from "@/lib/catalogue";
export default function CartPage() {
  const { lines, setQty, subtotal } = useCart();
  if (!lines.length) return <div className="page" style={{ padding: "40px 0" }}><h2>Your cart is empty</h2><Link className="btn" href="/">Continue shopping</Link></div>;
  return (<div className="page" style={{ padding: "24px 0" }}><h2>Your cart</h2>
    <table className="tbl"><thead><tr><th>Product</th><th>Qty</th><th>Total</th></tr></thead><tbody>
      {lines.map(l => <tr key={l.key}><td><Link href={`/products/${l.handle}`}>{l.title}</Link>{l.variant && <div style={{color:'#5f5f66'}}>{l.variant}</div>}<div>{money(l.price)}</div></td>
        <td><div className="qty"><button onClick={() => setQty(l.key, l.qty - 1)}>-</button><span>{l.qty}</span><button onClick={() => setQty(l.key, l.qty + 1)}>+</button></div></td>
        <td>{money(l.price * l.qty)}</td></tr>)}</tbody></table>
    <p style={{ textAlign: "right", fontSize: 20 }}><b>Subtotal {money(subtotal)}</b></p>
    <p style={{ textAlign: "right", color: "#5f5f66" }}>Delivery is calculated at checkout.</p>
    <p style={{ textAlign: "right" }}><Link className="btn" href="/checkout">Checkout</Link></p></div>);
}
