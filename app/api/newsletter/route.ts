import { db, mem } from "@/lib/db";
import { ok, bad, clean } from "@/lib/api";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const contact = clean(b?.contact, 120);
  if (!/^\S+@\S+\.\S+$/.test(contact) && !/^[+\d][\d\s]{6,18}$/.test(contact)) return bad("E-mail ou numéro WhatsApp invalide");
  const s = await db().catch(() => null);
  if (s) await s`INSERT INTO newsletter (contact) VALUES (${contact}) ON CONFLICT (contact) DO NOTHING`;
  else if (!mem.newsletter.some((n) => n.contact === contact)) mem.newsletter.push({ contact, created_at: new Date().toISOString() });
  return ok({ ok: true });
}
