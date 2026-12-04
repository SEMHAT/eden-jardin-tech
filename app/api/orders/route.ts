import { db, mem, makeRef } from "@/lib/db";
import { PRODUCTS } from "@/lib/catalog";
import { ok, bad, clean, phoneOk } from "@/lib/api";
export const dynamic = "force-dynamic";

const PAY = ["mixx", "flooz", "livraison", "whatsapp"];
const DELIVERY = { lome: 1500, grand_lome: 2500, retrait: 0 } as Record<string, number>;

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return bad("Requête invalide");
  const name = clean(b.name, 80), phone = clean(b.phone, 24), area = clean(b.area, 120), note = clean(b.note, 500);
  const payment = clean(b.payment, 20), zone = clean(b.zone, 20) || "lome";
  if (name.length < 2) return bad("Votre nom est requis");
  if (!phoneOk(phone)) return bad("Numéro de téléphone invalide");
  if (!PAY.includes(payment)) return bad("Moyen de paiement invalide");
  if (!Array.isArray(b.items) || !b.items.length) return bad("Panier vide");

  // Les prix sont recalculés côté serveur : le client ne fixe jamais le prix.
  const items = [];
  let total = 0;
  for (const it of b.items.slice(0, 30)) {
    const p = PRODUCTS.find((x) => x.id === it.id);
    if (!p) return bad("Produit inconnu");
    const qty = Math.max(1, Math.min(5, Number(it.qty) || 1));
    const custom = it.custom && typeof it.custom === "object" ? it.custom : null;
    const extra = custom ? Math.min(25000, Math.max(0, Number(custom.extra) || 0)) : 0;
    const gift = it.gift ? 3500 : 0;
    const line = (p.price + extra + gift) * qty;
    total += line;
    items.push({ id: p.id, name: p.name, price: p.price, qty, color: clean(it.color, 40), custom, gift: !!it.gift, line });
  }
  const shipping = DELIVERY[zone] ?? 1500;
  total += shipping;
  const ref = makeRef("EDN");
  const customer = { name, phone, area, note, zone, shipping };

  const s = await db().catch(() => null);
  if (s) {
    await s`INSERT INTO orders (ref, customer, items, total, payment) VALUES (${ref}, ${JSON.stringify(customer)}, ${JSON.stringify(items)}, ${total}, ${payment})`;
    for (const it of items) await s`UPDATE products SET stock = GREATEST(stock - ${it.qty}, 0), updated_at = now() WHERE id = ${it.id}`;
  } else {
    mem.orders.unshift({ ref, customer, items, total, payment, status: "nouvelle", created_at: new Date().toISOString() });
    for (const it of items) mem.stock[it.id] = Math.max(0, (mem.stock[it.id] ?? 0) - it.qty);
  }
  return ok({ ref, total, shipping });
}

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref");
  if (!ref) return bad("Référence manquante");
  const s = await db().catch(() => null);
  if (s) {
    const rows = await s`SELECT ref, items, total, payment, status, created_at FROM orders WHERE ref = ${ref}`;
    return rows[0] ? ok({ order: rows[0] }) : bad("Commande introuvable", 404);
  }
  const o = mem.orders.find((x) => x.ref === ref);
  return o ? ok({ order: { ref: o.ref, items: o.items, total: o.total, payment: o.payment, status: o.status, created_at: o.created_at } }) : bad("Commande introuvable", 404);
}
