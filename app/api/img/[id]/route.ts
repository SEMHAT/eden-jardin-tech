import { db, mem } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!id) return new Response("Introuvable", { status: 404 });
  const s = await db().catch(() => null);
  let row: { mime: string; data: Buffer | Uint8Array | string } | undefined;
  if (s) row = ((await s`SELECT mime, data FROM images WHERE id = ${id}`) as any[])[0];
  else row = mem.images.find((x) => x.id === id);
  if (!row) return new Response("Introuvable", { status: 404 });
  let buf: Buffer;
  if (typeof row.data === "string") buf = Buffer.from(row.data.replace(/^\\x/, ""), "hex"); else buf = Buffer.from(row.data);
  return new Response(new Uint8Array(buf), { headers: { "content-type": row.mime, "cache-control": "public, max-age=31536000, immutable" } });
}
