import { db, hasDb } from "@/lib/db";
import { ok } from "@/lib/api";
import { adminConfigured } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET() {
  let database = "mémoire (pas de DATABASE_URL)";
  if (hasDb()) { try { const s = await db(); await s!`SELECT 1`; database = "postgres ok"; } catch (e) { database = "postgres erreur: " + (e as Error).message; } }
  return ok({ status: "ok", app: "L'Eden", database, admin: adminConfigured() ? "configuré" : "ADMIN_KEY manquante", time: new Date().toISOString() });
}
