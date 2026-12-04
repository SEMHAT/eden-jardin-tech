import { ok, bad, guard, clean, num } from "@/lib/api";
import { upsertOffer, deleteOffer } from "@/lib/supply";
import { revalidatePath } from "next/cache";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  const product_id = clean(b?.product_id, 40), supplier_id = clean(b?.supplier_id, 60);
  if (!product_id || !supplier_id) return bad("Produit et fournisseur requis");
  const cost = num(b.cost, 0); if (!cost) return bad("Prix d'achat requis");
  await upsertOffer({ product_id, supplier_id, cost, stock: num(b.stock, 0, 100000), note: clean(b.note, 200) || null });
  revalidatePath("/", "layout"); return ok({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const u = new URL(req.url); const p = u.searchParams.get("product"), s = u.searchParams.get("supplier");
  if (!p || !s) return bad("Paramètres manquants");
  await deleteOffer(p, s); revalidatePath("/", "layout"); return ok({ ok: true });
}
