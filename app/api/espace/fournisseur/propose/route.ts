import { ok, bad, needRole, clean, num } from "@/lib/api";
import { saveProduct, getProducts } from "@/lib/data";
import { upsertOffer } from "@/lib/supply";
import { CATEGORIES, slugify, Product } from "@/lib/catalog";
// Le fournisseur propose un produit : la fiche est créée masquée, L'Eden la vérifie puis la met en ligne.
export async function POST(req: Request) {
  const r = await needRole("fournisseur"); if ("err" in r) return r.err;
  const b = await req.json().catch(() => null);
  const name = clean(b?.name, 80); if (name.length < 2) return bad("Nom du produit requis");
  if (!CATEGORIES.some((c) => c.id === b?.category)) return bad("Catégorie invalide");
  const cost = num(b?.cost, 0); if (!cost) return bad("Indiquez votre prix");
  const all = await getProducts({ all: true, raw: true });
  const id = "s" + Date.now().toString(36);
  let slug = slugify(name); if (all.some((p) => p.slug === slug)) slug += "-" + id.slice(-4);
  const p: Product = {
    id, slug, name, brand: clean(b.brand, 40), category: b.category, price: 0, oldPrice: null,
    images: (Array.isArray(b.images) ? b.images : []).map((x: unknown) => clean(x, 300)).filter((x: string) => x.startsWith("/api/img/")).slice(0, 6),
    tagline: "", description: clean(b.description, 2000), specs: {}, scores: { photo: 5, gaming: 5, battery: 5, work: 5, value: 5 }, colors: [],
    stock: 0, store: "eden", badge: null, customizable: false, published: false, featured: false, margin: null, pricing: "auto", proposedBy: r.s.supplierId,
  };
  await saveProduct(p);
  await upsertOffer({ product_id: id, supplier_id: r.s.supplierId!, cost, stock: num(b.stock, 0, 100000), note: null });
  return ok({ ok: true });
}
