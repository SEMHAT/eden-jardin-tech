import { db, mem, hasDb } from "@/lib/db";
import { getProducts, getEvents, getArticles, getStores, getSettings } from "@/lib/data";
import { ok, guard } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const g = await guard(); if (g) return g;
  const s = await db().catch(() => null);
  const [products, events, articles, stores, settings] = await Promise.all([getProducts({ all: true }), getEvents({ all: true }), getArticles({ all: true }), getStores(), getSettings()]);
  if (s) {
    const [orders, rsvps, vendors, newsletter] = await Promise.all([
      s`SELECT * FROM orders ORDER BY created_at DESC LIMIT 300`, s`SELECT * FROM rsvps ORDER BY created_at DESC LIMIT 500`,
      s`SELECT * FROM vendors ORDER BY created_at DESC LIMIT 300`, s`SELECT * FROM newsletter ORDER BY created_at DESC LIMIT 2000`,
    ]);
    return ok({ db: "postgres", orders, rsvps, vendors, newsletter, products, events, articles, stores, settings });
  }
  return ok({ db: hasDb() ? "erreur" : "mémoire", orders: mem.orders, rsvps: mem.rsvps, vendors: mem.vendors, newsletter: mem.newsletter, products, events, articles, stores, settings });
}
