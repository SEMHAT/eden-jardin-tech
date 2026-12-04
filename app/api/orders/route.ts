import { db, mem, makeRef } from "@/lib/db";
import { getProducts, getSettings, decrementStock } from "@/lib/data";
import { ok, bad, clean, phoneOk } from "@/lib/api";
export const dynamic = "force-dynamic";
const PAY = ["mixx", "flooz", "livraison", "whatsapp"];

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return bad("Requête invalide");
  const name = clean(b.name, 80), phone = clean(b.phone, 24), area = clean(b.area, 160), note = clean(b.note, 500);
  const payment = clean(b.payment, 20), zone = clean(b.zone, 20) || "lome";
  if (name.length < 2) return bad("Votre nom est requis");
  if (!phoneOk(phone)) return bad("Numéro de téléphone invalide");
  if (!PAY.includes(payment)) return bad("Moyen de paiement invalide");
  if (zone !== "retrait" && area.length < 3) return bad("Indiquez votre quartier pour la livraison");
  if (!Array.isArray(b.items) || !b.items.length) return bad("Panier vide");
  const [products, st] = await Promise.all([getProducts(), getSettings()]);

  // Les prix sont recalculés ici : le navigateur ne fixe jamais le prix.
  const items = []; let subtotal = 0;
  for (const it of b.items.slice(0, 30)) {
    const p = products.find((x) => x.id === it.id);
    if (!p) return bad("Un produit du panier n'est plus disponible");
    const qty = Math.max(1, Math.min(5, Number(it.qty) || 1));
    if (p.stock < qty) return bad(`Stock insuffisant pour ${p.name} (${p.stock} restant)`);
    const c = it.custom && typeof it.custom === "object" ? it.custom : null;
    const custom = c ? { color: clean(c.color, 40), finish: clean(c.finish, 40), pattern: clean(c.pattern, 40), engraving: clean(c.engraving, 18), ref: clean(c.ref, 30) } : null;
    const extra = custom ? (custom.engraving ? st.engraving : 0) + (custom.finish && custom.finish !== "Mat velours" ? 3000 : 0) + (custom.pattern && custom.pattern !== "Uni" ? 4000 : 0) : 0;
    const gift = it.gift ? st.giftWrap : 0;
    const line = (p.price + extra + gift) * qty;
    subtotal += line;
    items.push({ id: p.id, name: p.name, price: p.price, qty, color: clean(it.color, 40), custom, extra, gift: !!it.gift, line });
  }
  const shipping = zone === "retrait" ? 0 : subtotal >= st.freeFrom && zone === "lome" ? 0 : zone === "grand_lome" ? st.feeGrand : st.feeLome;
  const total = subtotal + shipping;
  const ref = makeRef("EDN");
  const customer = { name, phone, area, note, zone, shipping };
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO orders (ref, customer, items, total, payment) VALUES (${ref}, ${JSON.stringify(customer)}, ${JSON.stringify(items)}, ${total}, ${payment})`;
  else mem.orders.unshift({ ref, customer, items, total, payment, status: "nouvelle", created_at: new Date().toISOString() });
  for (const it of items) await decrementStock(it.id, it.qty);
  return ok({ ref, total, shipping });
}

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref");
  if (!ref) return bad("Référence manquante");
  const s = await db().catch(() => null);
  let o: any;
  if (s) o = ((await s`SELECT ref, items, total, payment, status, customer, created_at FROM orders WHERE ref = ${ref}`) as any[])[0];
  else o = mem.orders.find((x) => x.ref === ref);
  if (!o) return bad("Commande introuvable", 404);
  return ok({ order: { ref: o.ref, items: o.items, total: o.total, payment: o.payment, status: o.status, shipping: o.customer?.shipping ?? 0, created_at: o.created_at } });
}
