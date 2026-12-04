import { db, mem } from "@/lib/db";
import { ok, bad } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = await db().catch(() => null);
  if (s) return ok({ posts: await s`SELECT id, store, body, likes, created_at FROM posts ORDER BY created_at DESC LIMIT 30` });
  return ok({ posts: mem.posts });
}
export async function PATCH(req: Request) {
  const b = await req.json().catch(() => null);
  const id = Number(b?.id);
  if (!id) return bad("id manquant");
  const s = await db().catch(() => null);
  if (s) { const r = await s`UPDATE posts SET likes = likes + 1 WHERE id = ${id} RETURNING likes`; return ok({ likes: r[0]?.likes ?? 0 }); }
  const p = mem.posts.find((x) => x.id === id); if (p) p.likes++;
  return ok({ likes: p?.likes ?? 0 });
}
