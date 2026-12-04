import { db, mem } from "@/lib/db";
import { ok, bad, guard } from "@/lib/api";
const ST = ["nouvelle", "confirmée", "payée", "en livraison", "livrée", "annulée"];
export async function PATCH(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  if (!b?.ref || !ST.includes(b.status)) return bad("Paramètres invalides");
  const s = await db().catch(() => null);
  if (s) await s`UPDATE orders SET status = ${b.status} WHERE ref = ${b.ref}`;
  else { const o = mem.orders.find((x) => x.ref === b.ref); if (o) o.status = b.status; }
  return ok({ ok: true });
}
