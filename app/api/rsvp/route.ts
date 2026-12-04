import { db, mem } from "@/lib/db";
import { getEvents } from "@/lib/data";
import { ok, bad, clean, phoneOk } from "@/lib/api";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const event = clean(b?.event, 60), name = clean(b?.name, 80), phone = clean(b?.phone, 24);
  const guests = Math.max(1, Math.min(4, Number(b?.guests) || 1));
  if (!(await getEvents()).find((e) => e.id === event)) return bad("Évènement inconnu");
  if (name.length < 2 || !phoneOk(phone)) return bad("Nom et téléphone requis");
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO rsvps (event, name, phone, guests) VALUES (${event}, ${name}, ${phone}, ${guests})`;
  else mem.rsvps.unshift({ event, name, phone, guests, created_at: new Date().toISOString() });
  return ok({ ok: true });
}
