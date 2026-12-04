import { ok, bad, needRole, clean } from "@/lib/api";
import { getOrders, getOrder, patchOrder } from "@/lib/orders";
import { getSuppliers } from "@/lib/supply";
import { getSettings } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await needRole("livreur"); if ("err" in r) return r.err;
  const [orders, suppliers, st] = await Promise.all([getOrders(), getSuppliers(), getSettings()]);
  const mine = orders.filter((o) => o.courier_id === r.s.uid && o.status !== "annulée");
  return ok({
    me: { name: r.s.name },
    runs: mine.map((o) => ({
      ref: o.ref, status: o.status, created_at: o.created_at, payment: o.payment, total: o.total, zone: o.customer.zone,
      client: { name: o.customer.name, phone: o.customer.phone, area: o.customer.area, note: o.customer.note },
      pickups: Array.from(new Set(o.items.map((i) => i.source))).map((sid) => {
        const s = suppliers.find((x) => x.id === sid);
        return { name: sid === "eden" ? "Stock L'Eden" : s?.name ?? sid, address: sid === "eden" ? st.address : [s?.area, s?.address].filter(Boolean).join(", "), phone: sid === "eden" ? st.phone : s?.phone ?? "",
          items: o.items.filter((i) => i.source === sid).map((i) => ({ name: i.name, qty: i.qty, color: i.color, prep: i.prep })) };
      }),
    })),
  });
}
const STEPS: Record<string, { status: string; label: string }> = {
  "récupérée": { status: "en livraison", label: "Colis récupéré par le livreur" },
  "livrée": { status: "livrée", label: "Commande livrée au client" },
  "encaissée": { status: "payée", label: "Paiement encaissé par le livreur" },
};
export async function PATCH(req: Request) {
  const r = await needRole("livreur"); if ("err" in r) return r.err;
  const b = await req.json().catch(() => null);
  const o = await getOrder(clean(b?.ref, 40));
  if (!o || o.courier_id !== r.s.uid) return bad("Course introuvable", 404);
  const st = STEPS[clean(b?.step, 20)]; if (!st) return bad("Étape inconnue");
  const how = clean(b?.how, 30);
  await patchOrder(o.ref, { status: st.status }, how ? `${st.label} (${how})` : st.label, r.s.name);
  return ok({ ok: true });
}
