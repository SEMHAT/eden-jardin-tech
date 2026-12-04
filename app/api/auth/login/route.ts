import { NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/accounts";
import { verifyPassword, signUser, USER_COOKIE, adminConfigured } from "@/lib/auth";
export async function POST(req: Request) {
  if (!adminConfigured()) return NextResponse.json({ error: "Connexion indisponible pour le moment" }, { status: 503 });
  const b = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 400));
  const u = await getUserByEmail(String(b?.email ?? ""));
  if (!u || !verifyPassword(String(b?.password ?? ""), u.password)) return NextResponse.json({ error: "E-mail ou mot de passe incorrect" }, { status: 401 });
  if (u.status === "en attente") return NextResponse.json({ error: "Votre demande d'accès est en attente de validation par L'Eden" }, { status: 403 });
  if (u.status !== "actif" || !u.role) return NextResponse.json({ error: "Cet accès n'est pas actif" }, { status: 403 });
  const res = NextResponse.json({ ok: true, role: u.role });
  res.cookies.set(USER_COOKIE, signUser(u.id, u.ver), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 14 * 86400 });
  return res;
}
