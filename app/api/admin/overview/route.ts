import { db, mem, hasDb } from "@/lib/db";
import { getProducts, getEvents, getArticles, getStores, getSettings } from "@/lib/data";
import { getOrders } from "@/lib/orders";
import { listUsers } from "@/lib/accounts";
import { getSuppliers, getOffers, getPayouts } from "@/lib/supply";
import { getSession } from "@/lib/auth";
import { ok, guard } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const g = await guard(); if (g) return g;
  const s = await db().catch(() => null);
  const [products, priced, events, articles, stores, settings, orders, users, suppliers, offers, payouts, me] = await Promise.all([
    getProducts({ all: true, raw: true }), getProducts({ all: true }), getEvents({ all: true }), getArticles({ all: true }), getStores(), getSettings(),
    getOrders(), listUsers(), getSuppliers(), getOffers(), getPayouts(), getSession(),
  ]);
  const [rsvps, vendors, newsletter] = s
    ? await Promise.all([s`SELECT * FROM rsvps ORDER BY created_at DESC LIMIT 500`, s`SELECT * FROM vendors ORDER BY created_at DESC LIMIT 300`, s`SELECT * FROM newsletter ORDER BY created_at DESC LIMIT 2000`])
    : [mem.rsvps, mem.vendors, mem.newsletter];
  return ok({
    db: s ? "postgres" : hasDb() ? "erreur" : "mémoire", me: me?.kind === "owner" ? { name: "Propriétaire", owner: true } : { name: me && me.kind === "user" ? me.name : "", owner: false },
    orders, rsvps, vendors, newsletter, products, priced: Object.fromEntries(priced.map((p) => [p.id, { price: p.price, stock: p.stock }])),
    events, articles, stores, settings, users, suppliers, offers, payouts,
  });
}
