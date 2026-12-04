import { NextResponse } from "next/server";
import { checkKey, sessionValue, COOKIE, adminConfigured } from "@/lib/auth";
export async function POST(req: Request) {
  if (!adminConfigured()) return NextResponse.json({ error: "ADMIN_KEY n'est pas encore définie sur Vercel" }, { status: 503 });
  const b = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 400)); // ralentit les essais à répétition
  if (!b?.key || !checkKey(String(b.key))) return NextResponse.json({ error: "Clé incorrecte" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, sessionValue(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
  return res;
}
