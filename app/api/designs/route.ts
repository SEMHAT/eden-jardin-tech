import { db, mem, makeRef } from "@/lib/db";
import { ok, bad, clean } from "@/lib/api";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const product = clean(b?.product, 40);
  if (!product || !b?.config) return bad("Configuration manquante");
  const config = JSON.stringify(b.config).slice(0, 2000);
  const ref = makeRef("STU");
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO designs (ref, product, config) VALUES (${ref}, ${product}, ${config})`;
  else mem.designs.unshift({ ref, product, config: JSON.parse(config) });
  return ok({ ref });
}
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref");
  if (!ref) return bad("Référence manquante");
  const s = await db().catch(() => null);
  if (s) { const r = await s`SELECT ref, product, config FROM designs WHERE ref = ${ref}`; return r[0] ? ok(r[0]) : bad("Introuvable", 404); }
  const d = mem.designs.find((x) => x.ref === ref);
  return d ? ok(d) : bad("Introuvable", 404);
}
