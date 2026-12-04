import { db, mem } from "@/lib/db";
import { ok, bad, guard } from "@/lib/api";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const form = await req.formData().catch(() => null);
  const f = form?.get("file");
  if (!f || typeof f === "string") return bad("Fichier manquant");
  if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) return bad("Format accepté : JPG, PNG, WebP");
  if (f.size > 3_500_000) return bad("Image trop lourde (3,5 Mo max)");
  const buf = Buffer.from(await f.arrayBuffer());
  const s = await db().catch(() => null);
  let id: number;
  if (s) id = ((await s`INSERT INTO images (mime, data) VALUES (${f.type}, ${"\\x" + buf.toString("hex")}::bytea) RETURNING id`) as { id: number }[])[0].id;
  else { id = mem.images.length + 1; mem.images.push({ id, mime: f.type, data: buf }); }
  return ok({ url: `/api/img/${id}` });
}
