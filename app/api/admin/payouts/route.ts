import { ok, bad, guard, clean } from "@/lib/api";
import { getOrders, patchOrder } from "@/lib/orders";
import { addPayout } from "@/lib/supply";
// Règle au fournisseur tous ses articles livrés et non encore payés.
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  const sid = clean(b?.supplier_id, 60); if (!sid) return bad("Fournisseur requis");
  const orders = (await getOrders()).filter((o) => ["livrée", "payée"].includes(o.status));
  const lines: { ref: string; index: number; name: string; qty: number; cost: number }[] = [];
  for (const o of orders) o.items.forEach((it, i) => { if (it.source === sid && !it.paid && it.cost) lines.push({ ref: o.ref, index: i, name: it.name, qty: it.qty, cost: it.cost * it.qty }); });
  if (!lines.length) return bad("Rien à régler pour ce fournisseur");
  const amount = lines.reduce((t, l) => t + l.cost, 0);
  for (const ref of new Set(lines.map((l) => l.ref))) {
    const o = orders.find((x) => x.ref === ref)!;
    const items = o.items.map((it, i) => (lines.some((l) => l.ref === ref && l.index === i) ? { ...it, paid: true } : it));
    await patchOrder(ref, { items }, "Fournisseur réglé", "L'Eden");
  }
  await addPayout({ supplier_id: sid, amount, items: lines, note: clean(b?.note, 200) || null });
  return ok({ ok: true, amount });
}
