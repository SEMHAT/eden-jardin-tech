import "server-only";
import { db, mem } from "./db";

// Le fournisseur n'est jamais montré au client : ces données ne sortent que vers l'admin et l'espace fournisseur.
export type Supplier = { id: string; name: string; phone: string; area: string; address: string; contact: string; notes: string; active: boolean };
export type Offer = { id: number; product_id: string; supplier_id: string; cost: number; stock: number; note: string | null; updated_at: string };
export type Payout = { id: number; supplier_id: string; amount: number; items: { ref: string; index: number; name: string; qty: number; cost: number }[]; note: string | null; created_at: string };

export async function getSuppliers(): Promise<Supplier[]> {
  const s = await db().catch(() => null);
  if (s) return ((await s`SELECT data FROM suppliers ORDER BY created_at`) as { data: Supplier }[]).map((r) => r.data);
  return mem.suppliers;
}
export async function saveSupplier(x: Supplier) {
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO suppliers (id, data) VALUES (${x.id}, ${JSON.stringify(x)}) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
  else { const i = mem.suppliers.findIndex((y) => y.id === x.id); if (i >= 0) mem.suppliers[i] = x; else mem.suppliers.push(x); }
}

export async function getOffers(filter: { supplier?: string; product?: string } = {}): Promise<Offer[]> {
  const s = await db().catch(() => null);
  let rows: Offer[];
  if (s) rows = (await s`SELECT * FROM offers ORDER BY updated_at DESC`) as Offer[];
  else rows = mem.offers;
  return rows.filter((o) => (!filter.supplier || o.supplier_id === filter.supplier) && (!filter.product || o.product_id === filter.product));
}
export async function upsertOffer(o: { product_id: string; supplier_id: string; cost: number; stock: number; note?: string | null }) {
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO offers (product_id, supplier_id, cost, stock, note) VALUES (${o.product_id}, ${o.supplier_id}, ${o.cost}, ${o.stock}, ${o.note ?? null})
    ON CONFLICT (product_id, supplier_id) DO UPDATE SET cost = EXCLUDED.cost, stock = EXCLUDED.stock, note = EXCLUDED.note, updated_at = now()`;
  else {
    const e = mem.offers.find((x) => x.product_id === o.product_id && x.supplier_id === o.supplier_id);
    if (e) Object.assign(e, o, { updated_at: new Date().toISOString() });
    else mem.offers.push({ id: mem.offers.length + 1, note: null, ...o, updated_at: new Date().toISOString() });
  }
}
export async function deleteOffer(product_id: string, supplier_id: string) {
  const s = await db().catch(() => null);
  if (s) await s`DELETE FROM offers WHERE product_id = ${product_id} AND supplier_id = ${supplier_id}`;
  else mem.offers = mem.offers.filter((x) => !(x.product_id === product_id && x.supplier_id === supplier_id));
}
export async function takeOfferStock(product_id: string, supplier_id: string, qty: number) {
  const s = await db().catch(() => null);
  if (s) await s`UPDATE offers SET stock = GREATEST(stock - ${qty}, 0), updated_at = now() WHERE product_id = ${product_id} AND supplier_id = ${supplier_id}`;
  else { const e = mem.offers.find((x) => x.product_id === product_id && x.supplier_id === supplier_id); if (e) e.stock = Math.max(0, e.stock - qty); }
}

export async function getPayouts(supplier?: string): Promise<Payout[]> {
  const s = await db().catch(() => null);
  const rows: Payout[] = s ? ((await s`SELECT * FROM payouts ORDER BY created_at DESC`) as Payout[]) : mem.payouts;
  return supplier ? rows.filter((p) => p.supplier_id === supplier) : rows;
}
export async function addPayout(p: Omit<Payout, "id" | "created_at">) {
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO payouts (supplier_id, amount, items, note) VALUES (${p.supplier_id}, ${p.amount}, ${JSON.stringify(p.items)}, ${p.note})`;
  else mem.payouts.unshift({ ...p, id: mem.payouts.length + 1, created_at: new Date().toISOString() });
}

// Prix de vente = prix d'achat x (1 + marge), arrondi au multiple supérieur (500 FCFA par défaut).
export const sellPrice = (cost: number, marginPct: number, roundTo = 500) => Math.ceil((cost * (1 + marginPct / 100)) / roundTo) * roundTo;
