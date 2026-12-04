import { ok, bad, needRole, clean } from "@/lib/api";
import { getOrder, patchOrder } from "@/lib/orders";
export async function PATCH(req: Request) {
  const r = await needRole("fournisseur"); if ("err" in r) return r.err;
  const b = await req.json().catch(() => null);
  const o = await getOrder(clean(b?.ref, 40)); const i = Number(b?.index);
  if (!o || !o.items[i] || o.items[i].source !== r.s.supplierId) return bad("Article introuvable", 404);
  if (!["prêt", "indisponible", "à préparer"].includes(b?.prep)) return bad("Statut invalide");
  const items = o.items.map((it, k) => (k === i ? { ...it, prep: b.prep } : it));
  await patchOrder(o.ref, { items, ...(o.status === "confirmée" ? { status: "en préparation" } : {}) }, `${o.items[i].name} : ${b.prep}`, "Fournisseur");
  return ok({ ok: true });
}
