import { saveStore, deleteStore } from "@/lib/data";
import { ok, bad, guard, clean } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/catalog";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  if (!clean(b?.name)) return bad("Nom requis");
  await saveStore({ id: clean(b.id, 60) || slugify(b.name), name: clean(b.name, 80), area: clean(b.area, 80), tagline: clean(b.tagline, 160), phone: clean(b.phone, 24),
    verified: !!b.verified, image: clean(b.image, 300), since: new Date().getFullYear() });
  revalidatePath("/", "layout");
  return ok({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const id = new URL(req.url).searchParams.get("id"); if (!id || id === "eden") return bad("Suppression impossible");
  await deleteStore(id); revalidatePath("/", "layout"); return ok({ ok: true });
}
