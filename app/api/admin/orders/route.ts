import { ok, bad, guard, clean } from "@/lib/api";
import { patchOrder, STATUSES, getOrder } from "@/lib/orders";
import { getUser } from "@/lib/accounts";
export async function PATCH(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  const ref = clean(b?.ref, 40); const o = await getOrder(ref); if (!o) return bad("Commande introuvable", 404);
  if (b.status !== undefined) {
    if (!STATUSES.includes(b.status)) return bad("Statut invalide");
    await patchOrder(ref, { status: b.status }, `Statut : ${b.status}`, "L'Eden");
  }
  if (b.courier_id !== undefined) {
    const cid = b.courier_id ? Number(b.courier_id) : null;
    const c = cid ? await getUser(cid) : null;
    if (cid && (!c || c.role !== "livreur")) return bad("Livreur invalide");
    await patchOrder(ref, { courier_id: cid }, c ? `Livreur assigné : ${c.name}` : "Livreur retiré", "L'Eden");
  }
  if (b.item !== undefined && b.prep) {
    const items = o.items.map((it, i) => (i === Number(b.item) ? { ...it, prep: b.prep } : it));
    await patchOrder(ref, { items }, `Article ${o.items[Number(b.item)]?.name} : ${b.prep}`, "L'Eden");
  }
  return ok({ ok: true });
}
