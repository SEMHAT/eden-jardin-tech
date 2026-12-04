import { saveProduct, deleteProduct, getProducts } from "@/lib/data";
import { ok, bad, guard, clean, num } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { Product, slugify, CATEGORIES } from "@/lib/catalog";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null) as Partial<Product> | null;
  if (!b || !clean(b.name)) return bad("Nom requis");
  if (!CATEGORIES.some((c) => c.id === b.category)) return bad("Catégorie invalide");
  const all = await getProducts({ all: true });
  const id = clean(b.id, 40) || "x" + Date.now().toString(36);
  let slug = slugify(clean(b.slug, 60) || clean(b.name, 80));
  if (all.some((p) => p.slug === slug && p.id !== id)) slug = slug + "-" + id.slice(-4);
  const sc = (v: unknown) => num(v, 0, 10);
  const p: Product = {
    id, slug, name: clean(b.name, 80), brand: clean(b.brand, 40), category: b.category as Product["category"],
    price: num(b.price, 0), oldPrice: b.oldPrice ? num(b.oldPrice, 0) : null,
    images: (Array.isArray(b.images) ? b.images : []).map((x) => clean(x, 300)).filter(Boolean).slice(0, 8),
    tagline: clean(b.tagline, 120), description: clean(b.description, 2000),
    specs: Object.fromEntries(Object.entries(b.specs || {}).slice(0, 12).map(([k, v]) => [clean(k, 40), clean(v, 80)]).filter(([k]) => k)),
    scores: { photo: sc(b.scores?.photo), gaming: sc(b.scores?.gaming), battery: sc(b.scores?.battery), work: sc(b.scores?.work), value: sc(b.scores?.value) },
    colors: (Array.isArray(b.colors) ? b.colors : []).slice(0, 8).map((c) => ({ name: clean(c?.name, 30), hex: /^#[0-9a-f]{6}$/i.test(String(c?.hex)) ? String(c.hex) : "#cccccc" })).filter((c) => c.name),
    stock: num(b.stock, 0, 100000), store: clean(b.store, 40) || "eden", badge: clean(b.badge, 30) || null,
    customizable: !!b.customizable, published: b.published !== false, featured: !!b.featured,
    margin: b.margin === null || b.margin === undefined || (b.margin as unknown) === "" ? null : Math.max(0, Math.min(200, Number(b.margin))), pricing: b.pricing === "manuel" ? "manuel" : "auto", proposedBy: clean(b.proposedBy, 60) || null,
  };
  await saveProduct(p);
  revalidatePath("/", "layout");
  return ok({ product: p });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const id = new URL(req.url).searchParams.get("id"); if (!id) return bad("id manquant");
  await deleteProduct(id); revalidatePath("/", "layout"); return ok({ ok: true });
}
