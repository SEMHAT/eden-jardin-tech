import { saveEvent, deleteEvent } from "@/lib/data";
import { ok, bad, guard, clean, num } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/catalog";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  if (!clean(b?.title)) return bad("Titre requis");
  const d = clean(b.date, 30);
  await saveEvent({ id: clean(b.id, 60) || slugify(b.title), title: clean(b.title, 120), date: d && !isNaN(Date.parse(d)) ? new Date(d).toISOString() : null,
    place: clean(b.place, 120), image: clean(b.image, 300), kind: clean(b.kind, 30), blurb: clean(b.blurb, 800), capacity: num(b.capacity, 0, 100000), published: b.published !== false });
  revalidatePath("/", "layout");
  return ok({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const id = new URL(req.url).searchParams.get("id"); if (!id) return bad("id manquant");
  await deleteEvent(id); revalidatePath("/", "layout"); return ok({ ok: true });
}
