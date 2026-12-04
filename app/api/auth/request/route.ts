import { ok, bad, clean, phoneOk, emailOk } from "@/lib/api";
import { createUser } from "@/lib/accounts";
import { hashPassword } from "@/lib/auth";
const ROLES = ["equipe", "fournisseur", "livreur"];
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const name = clean(b?.name, 80), email = clean(b?.email, 120).toLowerCase(), phone = clean(b?.phone, 24), password = String(b?.password ?? ""), role = clean(b?.role, 20), message = clean(b?.message, 500);
  if (name.length < 2) return bad("Votre nom est requis");
  if (!emailOk(email)) return bad("Adresse e-mail invalide");
  if (!phoneOk(phone)) return bad("Numéro de téléphone invalide");
  if (password.length < 8) return bad("Le mot de passe doit faire au moins 8 caractères");
  if (!ROLES.includes(role)) return bad("Type d'accès invalide");
  await new Promise((r) => setTimeout(r, 300));
  const id = await createUser({ name, email, phone, password: hashPassword(password), role_requested: role, message });
  if (!id) return bad("Une demande existe déjà pour cette adresse e-mail");
  return ok({ ok: true });
}
