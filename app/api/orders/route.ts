import { makeRef } from "@/lib/db";
import { getProducts, getSettings, decrementStock } from "@/lib/data";
import { getOffers, takeOfferStock } from "@/lib/supply";
import { insertOrder, getOrder, OrderItem } from "@/lib/orders";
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
  const [priced, raw, offers, st] = await Promise.all([getProducts(), getProducts({ raw: true }), getOffers(), getSettings()]);

  // Prix recalculés ici, et attribution de chaque article au fournisseur le moins cher qui a le stock.
  const items: OrderItem[] = []; let subtotal = 0;
  const takes: (() => Promise<void>)[] = [];
  const left = new Map(offers.map((o) => [`${o.product_id}|${o.supplier_id}`, o.stock]));
  const own = new Map(raw.map((p) => [p.id, p.stock]));
  for (const it of b.items.slice(0, 30)) {
    const p = priced.find((x) => x.id === it.id);
    if (!p) return bad("Un produit du panier n'est plus disponible");
    const qty = Math.max(1, Math.min(5, Number(it.qty) || 1));
    const cand = offers.filter((o) => o.product_id === p.id && (left.get(`${o.product_id}|${o.supplier_id}`) ?? 0) >= qty).sort((a, z) => a.cost - z.cost)[0];
    let source = "eden", cost: number | null = null;
    if (cand) { source = cand.supplier_id; cost = cand.cost; left.set(`${cand.product_id}|${cand.supplier_id}`, (left.get(`${cand.product_id}|${cand.supplier_id}`) ?? 0) - qty); takes.push(() => takeOfferStock(p.id, cand.supplier_id, qty)); }
    else if ((own.get(p.id) ?? 0) >= qty) { own.set(p.id, (own.get(p.id) ?? 0) - qty); takes.push(() => decrementStock(p.id, qty)); }
    else return bad(`Stock insuffisant pour ${p.name}`);
    const c = it.custom && typeof it.custom === "object" ? it.custom : null;
    const custom = c ? { color: clean(c.color, 40), finish: clean(c.finish, 40), pattern: clean(c.pattern, 40), engraving: clean(c.engraving, 18), ref: clean(c.ref, 30) } : null;
    const extra = custom ? (custom.engraving ? st.engraving : 0) + (custom.finish && custom.finish !== "Mat velours" ? 3000 : 0) + (custom.pattern && custom.pattern !== "Uni" ? 4000 : 0) : 0;
    const gift = it.gift ? st.giftWrap : 0;
    const line = (p.price + extra + gift) * qty;
    subtotal += line;
    items.push({ id: p.id, name: p.name, price: p.price, qty, color: clean(it.color, 40), custom, extra, gift: !!it.gift, line, source, cost, prep: "à préparer" });
  }
  const shipping = zone === "retrait" ? 0 : subtotal >= st.freeFrom && zone === "lome" ? 0 : zone === "grand_lome" ? st.feeGrand : st.feeLome;
  const ref = makeRef("EDN");
  await insertOrder({ ref, customer: { name, phone, area, note, zone, shipping }, items, total: subtotal + shipping, payment, status: "nouvelle", courier_id: null,
    timeline: [{ at: new Date().toISOString(), label: "Commande reçue sur le site" }], created_at: new Date().toISOString() });
  for (const t of takes) await t();
  return ok({ ref, total: subtotal + shipping, shipping });
}

// Suivi public : jamais de fournisseur ni de prix d'achat.
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref");
  if (!ref) return bad("Référence manquante");
  const o = await getOrder(ref);
  if (!o) return bad("Commande introuvable", 404);
  return ok({ order: { ref: o.ref, items: o.items.map((i) => ({ name: i.name, qty: i.qty, line: i.line })), total: o.total, payment: o.payment, status: o.status,
    shipping: o.customer?.shipping ?? 0, created_at: o.created_at, timeline: (o.timeline ?? []).filter((t) => t.by !== "Fournisseur" && !/fournisseur|^Article|pièces/i.test(t.label)).map((t) => ({ at: t.at, label: t.label })) } });
}
