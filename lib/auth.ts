import "server-only";
import { createHmac, timingSafeEqual, scryptSync, randomBytes } from "crypto";
import { cookies } from "next/headers";

// Deux façons d'entrer :
//  - la clé propriétaire (ADMIN_KEY), réservée au propriétaire de L'Eden ;
//  - un compte (e-mail + mot de passe), créé sur demande puis validé par le propriétaire.
export const COOKIE = "eden_admin";
export const USER_COOKIE = "eden_s";
export type Role = "admin" | "fournisseur" | "livreur";
export type Session = { kind: "owner" } | { kind: "user"; uid: number; role: Role; supplierId: string | null; name: string; email: string };

const secret = () => process.env.ADMIN_KEY || "";
const token = (key: string) => createHmac("sha256", key).update("eden-admin-v1").digest("hex");
export const adminConfigured = () => secret().length >= 6;
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function checkKey(input: string) {
  if (!adminConfigured()) return false;
  return same(token(input), token(secret()));
}
export const sessionValue = () => token(secret());

// ---- Mots de passe ----
export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [salt, h] = (stored || "").split(":");
  if (!salt || !h) return false;
  return same(scryptSync(pw, salt, 32).toString("hex"), h);
}

// ---- Jeton de session utilisateur signé ----
export function signUser(uid: number, ver: number) {
  const body = Buffer.from(JSON.stringify({ uid, ver, exp: Date.now() + 14 * 864e5 })).toString("base64url");
  const sig = createHmac("sha256", secret() + ":users").update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function readUserToken(t: string): { uid: number; ver: number } | null {
  const [body, sig] = (t || "").split(".");
  if (!body || !sig || !adminConfigured()) return null;
  const expect = createHmac("sha256", secret() + ":users").update(body).digest("base64url");
  if (!same(sig, expect)) return null;
  try { const v = JSON.parse(Buffer.from(body, "base64url").toString()); return v.exp > Date.now() ? { uid: v.uid, ver: v.ver } : null; } catch { return null; }
}

export async function isOwner() {
  if (!adminConfigured()) return false;
  return same((await cookies()).get(COOKIE)?.value || "", sessionValue());
}

export async function getSession(): Promise<Session | null> {
  if (await isOwner()) return { kind: "owner" };
  const t = readUserToken((await cookies()).get(USER_COOKIE)?.value || "");
  if (!t) return null;
  const { getUser } = await import("./accounts");
  const u = await getUser(t.uid);
  if (!u || u.status !== "actif" || u.ver !== t.ver || !u.role) return null;
  return { kind: "user", uid: u.id, role: u.role, supplierId: u.supplier_id, name: u.name, email: u.email };
}

export async function isAdmin() {
  const s = await getSession();
  return !!s && (s.kind === "owner" || s.role === "admin");
}
