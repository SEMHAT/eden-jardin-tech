import { db, mem, hasDb } from "@/lib/db";
import { ok, bad } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const key = process.env.ADMIN_KEY;
  if (!key) return bad("ADMIN_KEY n'est pas configurée sur Vercel", 503);
  if (req.headers.get("x-admin-key") !== key) return bad("Clé invalide", 401);
  const s = await db().catch(() => null);
  if (s) {
    const [orders, rsvps, vendors, newsletter, stock] = await Promise.all([
      s`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`,
      s`SELECT * FROM rsvps ORDER BY created_at DESC LIMIT 200`,
      s`SELECT * FROM vendors ORDER BY created_at DESC LIMIT 200`,
      s`SELECT * FROM newsletter ORDER BY created_at DESC LIMIT 500`,
      s`SELECT id, slug, stock FROM products ORDER BY id`,
    ]);
    return ok({ db: "postgres", orders, rsvps, vendors, newsletter, stock });
  }
  return ok({ db: hasDb() ? "erreur" : "mémoire", ...mem });
}
export async function PATCH(req: Request) {
  const key = process.env.ADMIN_KEY;
  if (!key || req.headers.get("x-admin-key") !== key) return bad("Clé invalide", 401);
  const b = await req.json().catch(() => null);
  const st = ["nouvelle", "confirmée", "en livraison", "livrée", "annulée"];
  if (!b?.ref || !st.includes(b.status)) return bad("Paramètres invalides");
  const s = await db().catch(() => null);
  if (s) await s`UPDATE orders SET status = ${b.status} WHERE ref = ${b.ref}`;
  else { const o = mem.orders.find((x) => x.ref === b.ref); if (o) o.status = b.status; }
  return ok({ ok: true });
}
