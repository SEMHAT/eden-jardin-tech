import { ok, bad, needRole, clean, num } from "@/lib/api";
import { upsertOffer, deleteOffer } from "@/lib/supply";
import { getProducts } from "@/lib/data";
import { revalidatePath } from "next/cache";
export async function POST(req: Request) {
  const r = await needRole("fournisseur"); if ("err" in r) return r.err;
  const b = await req.json().catch(() => null);
  const product_id = clean(b?.product_id, 40);
  if (!(await getProducts({ all: true, raw: true })).some((p) => p.id === product_id)) return bad("Produit inconnu");
  const cost = num(b?.cost, 0); if (!cost) return bad("Indiquez votre prix");
  await upsertOffer({ product_id, supplier_id: r.s.supplierId!, cost, stock: num(b?.stock, 0, 100000), note: clean(b?.note, 200) || null });
  revalidatePath("/", "layout"); return ok({ ok: true });
}
export async function DELETE(req: Request) {
  const r = await needRole("fournisseur"); if ("err" in r) return r.err;
  const p = new URL(req.url).searchParams.get("product"); if (!p) return bad("Produit manquant");
  await deleteOffer(p, r.s.supplierId!); revalidatePath("/", "layout"); return ok({ ok: true });
}
