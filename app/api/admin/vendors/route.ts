import { db, mem } from "@/lib/db";
import { saveStore } from "@/lib/data";
import { ok, bad, guard } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/catalog";
export async function PATCH(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  const id = Number(b?.id); const status = String(b?.status || "");
  if (!id || !["en attente", "acceptée", "refusée"].includes(status)) return bad("Paramètres invalides");
  const s = await db().catch(() => null);
  let v: any;
  if (s) v = ((await s`UPDATE vendors SET status = ${status} WHERE id = ${id} RETURNING *`) as any[])[0];
  else { v = mem.vendors.find((x) => x.id === id); if (v) v.status = status; }
  if (v && status === "acceptée") await saveStore({ id: slugify(v.shop), name: v.shop, area: v.area || "Lomé", tagline: v.speciality || "", phone: v.phone, verified: false, since: new Date().getFullYear() });
  revalidatePath("/", "layout");
  return ok({ ok: true });
}
