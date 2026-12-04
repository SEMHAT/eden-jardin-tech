import { saveArticle, deleteArticle } from "@/lib/data";
import { ok, bad, guard, clean } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/catalog";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  if (!clean(b?.title)) return bad("Titre requis");
  const body = String(b.body ?? "").split(/\n\s*\n/).map((x) => x.trim().slice(0, 3000)).filter(Boolean).slice(0, 60);
  const words = body.join(" ").split(/\s+/).length;
  await saveArticle({ slug: clean(b.slug, 80) || slugify(b.title), kind: clean(b.kind, 30) || "Article", title: clean(b.title, 160), excerpt: clean(b.excerpt, 300),
    image: clean(b.image, 300), read: `${Math.max(1, Math.round(words / 200))} min`, body, published: b.published !== false });
  revalidatePath("/", "layout");
  return ok({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const slug = new URL(req.url).searchParams.get("slug"); if (!slug) return bad("slug manquant");
  await deleteArticle(slug); revalidatePath("/", "layout"); return ok({ ok: true });
}
