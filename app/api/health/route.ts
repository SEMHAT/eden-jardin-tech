import { db, hasDb } from "@/lib/db";
import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  let database = "mémoire (DATABASE_URL absent)";
  if (hasDb()) {
    try { const s = await db(); await s!`SELECT 1`; database = "postgres ok"; } catch (e) { database = "postgres erreur: " + (e as Error).message; }
  }
  return ok({ status: "ok", app: "L'Eden", database, time: new Date().toISOString() });
}
