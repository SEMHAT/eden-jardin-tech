import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { SEED_PRODUCTS, Product } from "./catalog";
import { SEED_ARTICLES, SEED_EVENTS, Article, EdenEvent } from "./content";

// Postgres (Neon) quand une URL de base est présente ; sinon stockage mémoire (développement local).
const url =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || process.env.STORAGE_URL || "";

let sql: NeonQueryFunction<false, false> | null = null;
if (url) sql = neon(url);
export const hasDb = () => !!sql;

export type Settings = {
  whatsapp: string; phone: string; email: string; address: string; hours: string;
  feeLome: number; feeGrand: number; freeFrom: number; announcement: string; giftWrap: number; engraving: number;
  studioGallery: string[]; defaultMargin: number; roundTo: number;
};
export const DEFAULT_SETTINGS: Settings = {
  whatsapp: "", phone: "", email: "", address: "Lomé, Togo", hours: "Lun–Sam, 9 h – 19 h",
  feeLome: 1500, feeGrand: 2500, freeFrom: 300000, announcement: "Livraison offerte à Lomé dès 300 000 FCFA d'achat",
  giftWrap: 3500, engraving: 7500, studioGallery: [], defaultMargin: 15, roundTo: 500,
};

export type Store = { id: string; name: string; area: string; tagline: string; phone?: string; verified: boolean; image?: string; since?: number };
const SEED_STORES: Store[] = [
  { id: "eden", name: "L'Eden", area: "Lomé", tagline: "Sélection officielle, vérifiée et garantie par L'Eden", verified: true, image: "/p/galaxy-range.jpg", since: 2026 },
];

let ready: Promise<void> | null = null;
async function init() {
  if (!sql) return;
  await sql`CREATE TABLE IF NOT EXISTS catalog (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, data JSONB NOT NULL, stock INT NOT NULL DEFAULT 0, sort INT NOT NULL DEFAULT 0, updated_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS stores (id TEXT PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, data JSONB NOT NULL, sort INT NOT NULL DEFAULT 0)`;
  await sql`CREATE TABLE IF NOT EXISTS articles (slug TEXT PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS images (id SERIAL PRIMARY KEY, mime TEXT NOT NULL, data BYTEA NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS orders (id SERIAL PRIMARY KEY, ref TEXT UNIQUE NOT NULL, customer JSONB NOT NULL, items JSONB NOT NULL, total INT NOT NULL, payment TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'nouvelle', created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS rsvps (id SERIAL PRIMARY KEY, event TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, guests INT DEFAULT 1, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS vendors (id SERIAL PRIMARY KEY, shop TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, area TEXT, speciality TEXT, plan TEXT, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'en attente'`;
  await sql`CREATE TABLE IF NOT EXISTS newsletter (id SERIAL PRIMARY KEY, contact TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS designs (id SERIAL PRIMARY KEY, ref TEXT UNIQUE NOT NULL, product TEXT NOT NULL, config JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS seeded (name TEXT PRIMARY KEY)`;
  await sql`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, phone TEXT, password TEXT NOT NULL, role_requested TEXT, role TEXT, status TEXT NOT NULL DEFAULT 'en attente', supplier_id TEXT, message TEXT, ver INT NOT NULL DEFAULT 1, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS suppliers (id TEXT PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS offers (id SERIAL PRIMARY KEY, product_id TEXT NOT NULL, supplier_id TEXT NOT NULL, cost INT NOT NULL, stock INT NOT NULL DEFAULT 0, note TEXT, updated_at TIMESTAMPTZ DEFAULT now(), UNIQUE (product_id, supplier_id))`;
  await sql`CREATE TABLE IF NOT EXISTS payouts (id SERIAL PRIMARY KEY, supplier_id TEXT NOT NULL, amount INT NOT NULL, items JSONB NOT NULL, note TEXT, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_id INT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS timeline JSONB NOT NULL DEFAULT '[]'::jsonb`;

  // Chaque jeu de départ n'est chargé qu'une seule fois : ensuite, l'admin est maître.
  const done = new Set(((await sql`SELECT name FROM seeded`) as { name: string }[]).map((r) => r.name));
  if (!done.has("catalog-v2")) {
    let i = 0;
    for (const p of SEED_PRODUCTS) await sql`INSERT INTO catalog (id, slug, data, stock, sort) VALUES (${p.id}, ${p.slug}, ${JSON.stringify(p)}, ${p.stock}, ${i++}) ON CONFLICT (id) DO NOTHING`;
    await sql`INSERT INTO seeded (name) VALUES ('catalog-v2')`;
  }
  if (!done.has("stores-v2")) {
    for (const s of SEED_STORES) await sql`INSERT INTO stores (id, data) VALUES (${s.id}, ${JSON.stringify(s)}) ON CONFLICT (id) DO NOTHING`;
    await sql`INSERT INTO seeded (name) VALUES ('stores-v2')`;
  }
  if (!done.has("events-v2")) {
    let i = 0;
    for (const e of SEED_EVENTS) await sql`INSERT INTO events (id, data, sort) VALUES (${e.id}, ${JSON.stringify({ ...e, published: true })}, ${i++}) ON CONFLICT (id) DO NOTHING`;
    await sql`INSERT INTO seeded (name) VALUES ('events-v2')`;
  }
  if (!done.has("articles-v2")) {
    let i = 0;
    for (const a of SEED_ARTICLES) {
      const at = new Date(Date.now() - i++ * 86400e3 * 3).toISOString();
      await sql`INSERT INTO articles (slug, data, created_at) VALUES (${a.slug}, ${JSON.stringify({ ...a, published: true })}, ${at}) ON CONFLICT (slug) DO NOTHING`;
    }
    await sql`INSERT INTO seeded (name) VALUES ('articles-v2')`;
  }
}

export async function db() {
  if (!sql) return null;
  if (!ready) ready = init().catch((e) => { ready = null; throw e; });
  await ready;
  return sql;
}

// ---- Stockage mémoire (sans base) ----
type Mem = {
  products: Product[]; stores: Store[]; events: EdenEvent[]; articles: (Article & { created_at: string })[]; settings: Settings;
  images: { id: number; mime: string; data: Buffer }[];
  orders: any[]; rsvps: any[]; vendors: any[]; newsletter: { contact: string; created_at: string }[]; designs: any[];
  users: any[]; suppliers: any[]; offers: any[]; payouts: any[];
};
const g = globalThis as unknown as { __edenMem3?: Mem };
export const mem: Mem =
  g.__edenMem3 ??
  (g.__edenMem3 = {
    products: structuredClone(SEED_PRODUCTS), stores: structuredClone(SEED_STORES),
    events: SEED_EVENTS.map((e) => ({ ...e, published: true })),
    articles: SEED_ARTICLES.map((a, i) => ({ ...a, published: true, created_at: new Date(Date.now() - i * 86400e3 * 3).toISOString() })),
    settings: { ...DEFAULT_SETTINGS }, images: [], orders: [], rsvps: [], vendors: [], newsletter: [], designs: [],
    users: [], suppliers: [], offers: [], payouts: [],
  });

export const makeRef = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
