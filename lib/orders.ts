import "server-only";
import { db, mem } from "./db";

export type OrderItem = {
  id: string; name: string; price: number; qty: number; color: string; custom: Record<string, string> | null; extra: number; gift: boolean; line: number;
  source: string; cost: number | null; prep: "à préparer" | "prêt" | "indisponible"; paid?: boolean;
};
export type Order = {
  ref: string; customer: { name: string; phone: string; area: string; note: string; zone: string; shipping: number }; items: OrderItem[];
  total: number; payment: string; status: string; courier_id: number | null; timeline: { at: string; label: string; by?: string }[]; created_at: string;
};
export const STATUSES = ["nouvelle", "confirmée", "en préparation", "prête", "en livraison", "livrée", "payée", "annulée"];

export async function getOrders(): Promise<Order[]> {
  const s = await db().catch(() => null);
  if (s) return (await s`SELECT ref, customer, items, total, payment, status, courier_id, timeline, created_at FROM orders ORDER BY created_at DESC LIMIT 1000`) as Order[];
  return mem.orders;
}
export async function getOrder(ref: string): Promise<Order | undefined> {
  const s = await db().catch(() => null);
  if (s) return ((await s`SELECT ref, customer, items, total, payment, status, courier_id, timeline, created_at FROM orders WHERE ref = ${ref}`) as Order[])[0];
  return mem.orders.find((o) => o.ref === ref);
}
export async function insertOrder(o: Order) {
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO orders (ref, customer, items, total, payment, status, timeline) VALUES (${o.ref}, ${JSON.stringify(o.customer)}, ${JSON.stringify(o.items)}, ${o.total}, ${o.payment}, ${o.status}, ${JSON.stringify(o.timeline)})`;
  else mem.orders.unshift(o);
}
// Met à jour une commande et ajoute une ligne à son historique.
export async function patchOrder(ref: string, patch: Partial<Pick<Order, "status" | "courier_id" | "items">>, label?: string, by?: string) {
  const o = await getOrder(ref); if (!o) return null;
  const n: Order = { ...o, ...patch, timeline: label ? [...(o.timeline ?? []), { at: new Date().toISOString(), label, by }] : o.timeline ?? [] };
  // Toutes les pièces prêtes : la commande passe à « prête »
  if (patch.items && n.status === "en préparation" && n.items.every((i) => i.prep === "prêt")) { n.status = "prête"; n.timeline.push({ at: new Date().toISOString(), label: "Toutes les pièces sont prêtes" }); }
  const s = await db().catch(() => null);
  if (s) await s`UPDATE orders SET status = ${n.status}, courier_id = ${n.courier_id}, items = ${JSON.stringify(n.items)}, timeline = ${JSON.stringify(n.timeline)} WHERE ref = ${ref}`;
  else Object.assign(o, n);
  return n;
}
