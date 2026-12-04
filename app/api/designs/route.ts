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
