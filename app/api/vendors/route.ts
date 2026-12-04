import { db, mem } from "@/lib/db";
import { ok, bad, clean, phoneOk } from "@/lib/api";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const shop = clean(b?.shop, 80), name = clean(b?.name, 80), phone = clean(b?.phone, 24);
  const area = clean(b?.area, 80), speciality = clean(b?.speciality, 80), plan = clean(b?.plan, 20);
  if (shop.length < 2 || name.length < 2 || !phoneOk(phone)) return bad("Boutique, nom et téléphone requis");
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO vendors (shop, name, phone, area, speciality, plan) VALUES (${shop}, ${name}, ${phone}, ${area}, ${speciality}, ${plan})`;
  else mem.vendors.unshift({ id: mem.vendors.length + 1, shop, name, phone, area, speciality, plan, status: "en attente", created_at: new Date().toISOString() });
  return ok({ ok: true });
}
