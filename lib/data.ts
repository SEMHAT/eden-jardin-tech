import "server-only";
import { db, mem, DEFAULT_SETTINGS, Settings, Store } from "./db";
import { Product } from "./catalog";
import { Article, EdenEvent } from "./content";
import { getOffers, sellPrice, Offer } from "./supply";

const safe = async <T,>(fn: () => Promise<T>, fallback: () => T): Promise<T> => {
  try { const s = await db(); if (!s) return fallback(); return await fn(); } catch (e) { console.error("[data]", e); return fallback(); }
};

// ---------- Produits ----------
// Applique les offres fournisseurs : prix de vente calculé (meilleur prix d'achat + marge) et stock cumulé.
export function priceWithOffers(list: Product[], offers: Offer[], defaultMargin: number, roundTo: number): Product[] {
  return list.map((p) => {
    const mine = offers.filter((o) => o.product_id === p.id && o.stock > 0);
    if (!mine.length) return p;
    const best = Math.min(...mine.map((o) => o.cost));
    const price = p.pricing === "manuel" ? p.price : sellPrice(best, p.margin ?? defaultMargin, roundTo);
    return { ...p, price, stock: p.stock + mine.reduce((t, o) => t + o.stock, 0) };
  });
}

export async function getProducts(opts: { all?: boolean; raw?: boolean } = {}): Promise<Product[]> {
  const base = await getProductsRaw(opts);
  if (opts.raw) return base;
  const [offers, st] = await Promise.all([getOffers().catch(() => []), getSettings()]);
  return priceWithOffers(base, offers, st.defaultMargin ?? 15, st.roundTo ?? 500);
}

async function getProductsRaw(opts: { all?: boolean } = {}): Promise<Product[]> {
  return safe(async () => {
    const s = (await db())!;
    const rows = (await s`SELECT data, stock FROM catalog ORDER BY sort, updated_at`) as { data: Product; stock: number }[];
    const list = rows.map((r) => ({ ...r.data, stock: r.stock }));
    return opts.all ? list : list.filter((p) => p.published);
  }, () => (opts.all ? mem.products : mem.products.filter((p) => p.published)));
}
export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}
export async function saveProduct(p: Product) {
  const s = await db();
  if (s) {
    await s`INSERT INTO catalog (id, slug, data, stock, sort) VALUES (${p.id}, ${p.slug}, ${JSON.stringify(p)}, ${p.stock}, (SELECT COALESCE(MAX(sort),0)+1 FROM catalog))
      ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, data = EXCLUDED.data, stock = EXCLUDED.stock, updated_at = now()`;
  } else {
    const i = mem.products.findIndex((x) => x.id === p.id);
    if (i >= 0) mem.products[i] = p; else mem.products.push(p);
  }
}
export async function deleteProduct(id: string) {
  const s = await db();
  if (s) await s`DELETE FROM catalog WHERE id = ${id}`;
  else mem.products = mem.products.filter((p) => p.id !== id);
}
export async function decrementStock(id: string, qty: number) {
  const s = await db();
  if (s) await s`UPDATE catalog SET stock = GREATEST(stock - ${qty}, 0), updated_at = now() WHERE id = ${id}`;
  else { const p = mem.products.find((x) => x.id === id); if (p) p.stock = Math.max(0, p.stock - qty); }
}

// ---------- Réglages ----------
export async function getSettings(): Promise<Settings> {
  return safe(async () => {
    const s = (await db())!;
    const r = (await s`SELECT value FROM settings WHERE key = 'main'`) as { value: Partial<Settings> }[];
    return { ...DEFAULT_SETTINGS, ...(r[0]?.value ?? {}) };
  }, () => mem.settings);
}
export async function saveSettings(v: Settings) {
  const s = await db();
  if (s) await s`INSERT INTO settings (key, value) VALUES ('main', ${JSON.stringify(v)}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  else mem.settings = v;
}

// ---------- Évènements ----------
export async function getEvents(opts: { all?: boolean } = {}): Promise<EdenEvent[]> {
  return safe(async () => {
    const s = (await db())!;
    const rows = (await s`SELECT data FROM events ORDER BY sort`) as { data: EdenEvent }[];
    const list = rows.map((r) => r.data);
    return opts.all ? list : list.filter((e) => e.published !== false);
  }, () => (opts.all ? mem.events : mem.events.filter((e) => e.published !== false)));
}
export async function saveEvent(e: EdenEvent) {
  const s = await db();
  if (s) await s`INSERT INTO events (id, data, sort) VALUES (${e.id}, ${JSON.stringify(e)}, (SELECT COALESCE(MAX(sort),0)+1 FROM events)) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
  else { const i = mem.events.findIndex((x) => x.id === e.id); if (i >= 0) mem.events[i] = e; else mem.events.push(e); }
}
export async function deleteEvent(id: string) {
  const s = await db();
  if (s) await s`DELETE FROM events WHERE id = ${id}`; else mem.events = mem.events.filter((e) => e.id !== id);
}

// ---------- Articles ----------
export async function getArticles(opts: { all?: boolean } = {}): Promise<(Article & { created_at: string })[]> {
  return safe(async () => {
    const s = (await db())!;
    const rows = (await s`SELECT data, created_at FROM articles ORDER BY created_at DESC`) as { data: Article; created_at: string }[];
    const list = rows.map((r) => ({ ...r.data, created_at: String(r.created_at) }));
    return opts.all ? list : list.filter((a) => a.published !== false);
  }, () => (opts.all ? mem.articles : mem.articles.filter((a) => a.published !== false)));
}
export async function saveArticle(a: Article) {
  const s = await db();
  if (s) await s`INSERT INTO articles (slug, data) VALUES (${a.slug}, ${JSON.stringify(a)}) ON CONFLICT (slug) DO UPDATE SET data = EXCLUDED.data`;
  else { const i = mem.articles.findIndex((x) => x.slug === a.slug); if (i >= 0) mem.articles[i] = { ...mem.articles[i], ...a }; else mem.articles.unshift({ ...a, created_at: new Date().toISOString() }); }
}
export async function deleteArticle(slug: string) {
  const s = await db();
  if (s) await s`DELETE FROM articles WHERE slug = ${slug}`; else mem.articles = mem.articles.filter((a) => a.slug !== slug);
}

// ---------- Boutiques ----------
export async function getStores(): Promise<Store[]> {
  return safe(async () => {
    const s = (await db())!;
    return ((await s`SELECT data FROM stores ORDER BY created_at`) as { data: Store }[]).map((r) => r.data);
  }, () => mem.stores);
}
export async function saveStore(st: Store) {
  const s = await db();
  if (s) await s`INSERT INTO stores (id, data) VALUES (${st.id}, ${JSON.stringify(st)}) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
  else { const i = mem.stores.findIndex((x) => x.id === st.id); if (i >= 0) mem.stores[i] = st; else mem.stores.push(st); }
}
export async function deleteStore(id: string) {
  const s = await db();
  if (s) await s`DELETE FROM stores WHERE id = ${id}`; else mem.stores = mem.stores.filter((x) => x.id !== id);
}
