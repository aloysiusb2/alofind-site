// Order security tests: the server must never trust prices, totals or quantities from the browser.
// Run: npm run build && npm run test:security   (starts the built app on a spare port; or set BASE=http://...)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const cat = JSON.parse(readFileSync(new URL("../data/catalogue.json", import.meta.url), "utf8"));
const DELIVERY = 199;
const single = cat.find(p => p.variants.length === 1 && p.price > 1000);
const multi = cat.find(p => p.variants.length > 3 && new Set(p.variants.map(v => v.price)).size > 1);
const mv = multi.variants[1];
let BASE = process.env.BASE; let server;

before(async () => {
  if (BASE) return;
  const port = 3471; BASE = `http://localhost:${port}`;
  server = spawn("npx", ["next", "start", "-p", String(port)], { cwd: new URL("..", import.meta.url).pathname, env: { ...process.env, ORDER_WEBHOOK_URL: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(BASE + "/robots.txt"); return; } catch { await new Promise(r => setTimeout(r, 500)); } }
  throw new Error("server did not start");
});
after(() => server?.kill());

const customer = { name: "Test Buyer", phone: "0712345678", town: "Nairobi", address: "Test address" };
const post = async (path, body) => { const r = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };
const order = (lines, expectedTotal, extra = {}) => post("/api/orders", { customer, lines, expectedTotal, ...extra });
const goodLines = () => [{ handle: single.handle, variant: single.variants[0].title, qty: 2, price: single.variants[0].price }, { handle: multi.handle, variant: mv.title, qty: 1, price: mv.price }];
const goodTotal = single.variants[0].price * 2 + mv.price + DELIVERY;

test("legitimate order is accepted and priced by the server", async () => {
  const q = await post("/api/cart/quote", { lines: goodLines() });
  assert.equal(q.status, 200); assert.equal(q.body.quote.total, goodTotal); assert.equal(q.body.quote.delivery, DELIVERY);
  const r = await order(goodLines(), goodTotal);
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.match(r.body.id, /^AF/); assert.equal(r.body.total, goodTotal);
});

test("single-option item without a variant name (older carts) still works", async () => {
  const r = await order([{ handle: single.handle, qty: 1, price: single.price }], single.variants[0].price + DELIVERY);
  assert.equal(r.status, 200, JSON.stringify(r.body));
});

test("changed product price in the request is refused (409 with the real price)", async () => {
  const lines = goodLines(); lines[0].price = 1;
  const r = await order(lines, 1 * 2 + mv.price + DELIVERY);
  assert.equal(r.status, 409); assert.equal(r.body.quote.lines[0].unitPrice, single.variants[0].price); assert.equal(r.body.quote.total, goodTotal);
});

test("changed price with the real total is still refused", async () => {
  const lines = goodLines(); lines[1].price = 10;
  const r = await order(lines, goodTotal); assert.equal(r.status, 409);
});

test("changed subtotal / total is refused", async () => {
  for (const t of [1, goodTotal - 1, goodTotal + 1, 0, -5, String(goodTotal), null, undefined]) {
    const r = await order(goodLines(), t); assert.equal(r.status, 409, `expectedTotal=${t}`);
  }
});

test("client discounts, delivery, subtotal and tax fields are ignored", async () => {
  const r = await order(goodLines(), goodTotal, { subtotal: 1, delivery: 0, discount: 999999, tax: -100, total: 1 });
  assert.equal(r.status, 200); assert.equal(r.body.total, goodTotal);
  const q = await post("/api/cart/quote", { lines: goodLines(), discount: 999999, delivery: 0 });
  assert.equal(q.body.quote.total, goodTotal); assert.equal(q.body.quote.discount, 0);
});

test("changed quantity is priced by the server; total must match", async () => {
  const lines = goodLines(); lines[0].qty = 5; // a real quantity change with the old total
  const r = await order(lines, goodTotal); assert.equal(r.status, 409); assert.equal(r.body.quote.lines[0].qty, 5);
  assert.equal(r.body.quote.total, single.variants[0].price * 5 + mv.price + DELIVERY);
});

test("invalid quantities are rejected", async () => {
  for (const qty of [0, -1, -100, 2.5, 0.1, 21, 1000, 1e9, Infinity, NaN, "2", "abc", null, undefined, true, [1], { n: 1 }]) {
    const lines = goodLines(); lines[0].qty = qty;
    for (const path of ["/api/orders", "/api/cart/quote"]) {
      const r = path === "/api/orders" ? await order(lines, goodTotal) : await post(path, { lines });
      assert.equal(r.status, 400, `${path} qty=${JSON.stringify(qty)}`);
      if (r.body.problems) assert.equal(r.body.problems[0].reason, "invalid_quantity");
    }
  }
});

test("too many items in total is rejected", async () => {
  const lines = cat.filter(p => p.variants.length === 1).slice(0, 4).map(p => ({ handle: p.handle, qty: 20, price: p.price }));
  const r = await post("/api/cart/quote", { lines }); assert.equal(r.status, 400);
});

test("unknown product is rejected", async () => {
  const r = await order([{ handle: "free-iphone-17", qty: 1, price: 1 }], 200);
  assert.equal(r.status, 400); assert.equal(r.body.problems[0].reason, "unknown_product");
});

test("unknown or tampered variant is rejected", async () => {
  for (const variant of ["Platinum Edition", "", 0, { title: mv.title }]) {
    const r = await order([{ handle: multi.handle, variant, qty: 1, price: 1 }], 200);
    assert.equal(r.status, 400, `variant=${JSON.stringify(variant)}`); assert.equal(r.body.problems[0].reason, "unknown_variant");
  }
  // a variant of a different product
  const r = await order([{ handle: single.handle, variant: mv.title, qty: 1, price: mv.price }], mv.price + DELIVERY);
  assert.equal(r.status, 400);
});

test("stale price (cart saved when price was different) is refused with the new price", async () => {
  const lines = goodLines(); lines[0].price = single.variants[0].price + 500; // price dropped since
  const stale = (single.variants[0].price + 500) * 2 + mv.price + DELIVERY;
  const r = await order(lines, stale);
  assert.equal(r.status, 409); assert.ok(r.body.changes.length >= 1); assert.equal(r.body.quote.total, goodTotal);
});

test("duplicate lines and malformed carts are rejected", async () => {
  const l = goodLines()[0];
  assert.equal((await order([l, l], goodTotal)).status, 400);
  for (const lines of [[], "x", null, {}, Array(31).fill(l)]) assert.equal((await order(lines, 1)).status, 400);
});

test("missing customer details are rejected", async () => {
  const r = await post("/api/orders", { customer: { name: "x" }, lines: goodLines(), expectedTotal: goodTotal });
  assert.equal(r.status, 400);
});
