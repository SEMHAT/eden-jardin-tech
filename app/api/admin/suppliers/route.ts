import { ok, bad, guard, clean } from "@/lib/api";
import { getSuppliers, saveSupplier } from "@/lib/supply";
import { slugify } from "@/lib/catalog";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  if (!clean(b?.name)) return bad("Nom requis");
  const all = await getSuppliers();
  let id = clean(b.id, 60);
  if (!id) { id = slugify(b.name) || "fournisseur"; if (all.some((x) => x.id === id)) id += "-" + Date.now().toString(36).slice(-3); }
  await saveSupplier({ id, name: clean(b.name, 80), phone: clean(b.phone, 24), area: clean(b.area, 80), address: clean(b.address, 200), contact: clean(b.contact, 80), notes: clean(b.notes, 500), active: b.active !== false });
  return ok({ ok: true, id });
}
