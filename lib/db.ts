import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { PRODUCTS } from "./catalog";

// Postgres (Neon) quand DATABASE_URL est présent ; sinon stockage mémoire
// pour que le site reste fonctionnel en local ou avant le branchement de la base.

const url =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.STORAGE_URL ||
  "";

let sql: NeonQueryFunction<false, false> | null = null;
if (url) sql = neon(url);

export const hasDb = () => !!sql;

let ready: Promise<void> | null = null;

async function init() {
  if (!sql) return;
  await sql`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY, slug TEXT UNIQUE, data JSONB NOT NULL, stock INT NOT NULL DEFAULT 0, updated_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY, ref TEXT UNIQUE NOT NULL, customer JSONB NOT NULL, items JSONB NOT NULL,
    total INT NOT NULL, payment TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'nouvelle', created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS rsvps (
    id SERIAL PRIMARY KEY, event TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, guests INT DEFAULT 1, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS vendors (
    id SERIAL PRIMARY KEY, shop TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, area TEXT, speciality TEXT, plan TEXT, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS newsletter (
    id SERIAL PRIMARY KEY, contact TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS designs (
    id SERIAL PRIMARY KEY, ref TEXT UNIQUE NOT NULL, product TEXT NOT NULL, config JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY, store TEXT NOT NULL, body TEXT NOT NULL, likes INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`;

  const [{ count }] = (await sql`SELECT count(*)::int AS count FROM products`) as { count: number }[];
  if (count < PRODUCTS.length) {
    for (const p of PRODUCTS) {
      await sql`INSERT INTO products (id, slug, data, stock) VALUES (${p.id}, ${p.slug}, ${JSON.stringify(p)}, ${p.stock})
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
    }
  }
  const [{ n }] = (await sql`SELECT count(*)::int AS n FROM posts`) as { n: number }[];
  if (n === 0) {
    for (const s of SEED_POSTS) await sql`INSERT INTO posts (store, body, likes) VALUES (${s.store}, ${s.body}, ${s.likes})`;
  }
}

export const SEED_POSTS = [
  { store: "kodjo", body: "Arrivage Galaxy A56 : 15 pièces, coloris olive et graphite. Réservez par la plateforme, retrait à Bè ou livraison.", likes: 24 },
  { store: "lagune", body: "Rentrée universitaire : -7 % sur l'IdeaPad Slim 5 avec housse offerte, jusqu'à épuisement du stock.", likes: 41 },
  { store: "sonora", body: "Atelier écoute ce samedi : venez comparer le XM5 et le Studio Pro, avec café offert.", likes: 17 },
  { store: "eden", body: "Nouveau dans le Studio : gravure laser sur coques et housses de PC. Votre prénom, votre logo, votre pagne.", likes: 63 },
];

export async function db() {
  if (!sql) return null;
  if (!ready) ready = init().catch((e) => { ready = null; throw e; });
  await ready;
  return sql;
}

// ---- Stockage mémoire de secours ----
type Mem = { orders: any[]; rsvps: any[]; vendors: any[]; newsletter: string[]; designs: any[]; posts: any[]; stock: Record<string, number> };
const g = globalThis as unknown as { __edenMem?: Mem };
export const mem: Mem =
  g.__edenMem ??
  (g.__edenMem = {
    orders: [], rsvps: [], vendors: [], newsletter: [], designs: [],
    posts: SEED_POSTS.map((p, i) => ({ id: i + 1, ...p, created_at: new Date(Date.now() - i * 3600e3 * 7).toISOString() })),
    stock: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.stock])),
  });

export const makeRef = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
