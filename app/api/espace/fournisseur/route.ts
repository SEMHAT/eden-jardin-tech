import { ok, needRole } from "@/lib/api";
import { getOrders } from "@/lib/orders";
import { getOffers, getPayouts, getSuppliers } from "@/lib/supply";
import { getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/catalog";
export const dynamic = "force-dynamic";
// Le fournisseur ne voit ni le client, ni le prix de vente, ni la marge.
export async function GET() {
  const r = await needRole("fournisseur"); if ("err" in r) return r.err;
  const sid = r.s.supplierId ?? "";
  const [orders, offers, payouts, suppliers, products] = await Promise.all([getOrders(), getOffers({ supplier: sid }), getPayouts(sid), getSuppliers(), getProducts({ all: true, raw: true })]);
  const visible = orders.filter((o) => !["nouvelle", "annulée"].includes(o.status));
  const tasks = visible.flatMap((o) => o.items.map((it, index) => ({ it, index, o })).filter((x) => x.it.source === sid).map(({ it, index, o }) => ({
    ref: o.ref, index, date: o.created_at, orderStatus: o.status, name: it.name, qty: it.qty, color: it.color, custom: it.custom ? { color: it.custom.color, finish: it.custom.finish, pattern: it.custom.pattern } : null,
    cost: it.cost, prep: it.prep, paid: !!it.paid,
  })));
  const due = tasks.filter((t) => ["livrée", "payée"].includes(t.orderStatus) && !t.paid).reduce((s, t) => s + (t.cost ?? 0) * t.qty, 0);
  const pending = tasks.filter((t) => !["livrée", "payée"].includes(t.orderStatus)).reduce((s, t) => s + (t.cost ?? 0) * t.qty, 0);
  return ok({
    me: { name: r.s.name, email: r.s.email }, supplier: suppliers.find((s) => s.id === sid) ?? null, tasks, due, pending, payouts,
    offers: offers.map((o) => { const p = products.find((x) => x.id === o.product_id); return { ...o, name: p?.name ?? o.product_id, brand: p?.brand ?? "", image: p?.images[0] ?? "", published: p?.published ?? false }; }),
    catalog: products.map((p) => ({ id: p.id, name: p.name, brand: p.brand, category: p.category, image: p.images[0] ?? "" })),
    categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
  });
}
