import "server-only";
import { db, mem } from "./db";
import type { Role } from "./auth";

export type User = {
  id: number; email: string; name: string; phone: string | null; password: string; role_requested: string | null;
  role: Role | null; status: "en attente" | "actif" | "refusé" | "suspendu"; supplier_id: string | null; message: string | null; ver: number; created_at: string;
};
export type PublicUser = Omit<User, "password">;
export const strip = (u: User): PublicUser => { const { password: _p, ...rest } = u; return rest; };

export async function getUser(id: number): Promise<User | undefined> {
  const s = await db().catch(() => null);
  if (s) return ((await s`SELECT * FROM users WHERE id = ${id}`) as User[])[0];
  return mem.users.find((u) => u.id === id);
}
export async function getUserByEmail(email: string): Promise<User | undefined> {
  const e = email.toLowerCase().trim();
  const s = await db().catch(() => null);
  if (s) return ((await s`SELECT * FROM users WHERE email = ${e}`) as User[])[0];
  return mem.users.find((u) => u.email === e);
}
export async function listUsers(): Promise<PublicUser[]> {
  const s = await db().catch(() => null);
  const rows: User[] = s ? ((await s`SELECT * FROM users ORDER BY created_at DESC`) as User[]) : mem.users;
  return rows.map(strip);
}
export async function createUser(u: { email: string; name: string; phone: string; password: string; role_requested: string; message: string }) {
  const s = await db().catch(() => null);
  const email = u.email.toLowerCase().trim();
  if (s) {
    const r = (await s`INSERT INTO users (email, name, phone, password, role_requested, message) VALUES (${email}, ${u.name}, ${u.phone}, ${u.password}, ${u.role_requested}, ${u.message}) ON CONFLICT (email) DO NOTHING RETURNING id`) as { id: number }[];
    return r[0]?.id ?? null;
  }
  if (mem.users.some((x) => x.email === email)) return null;
  const id = mem.users.length + 1;
  mem.users.push({ id, ...u, email, role: null, status: "en attente", supplier_id: null, ver: 1, created_at: new Date().toISOString() });
  return id;
}
export async function updateUser(id: number, patch: Partial<Pick<User, "role" | "status" | "supplier_id" | "password" | "name" | "phone">>, bump = false) {
  const s = await db().catch(() => null);
  const cur = await getUser(id);
  if (!cur) return;
  const n = { ...cur, ...patch, ver: bump ? cur.ver + 1 : cur.ver };
  if (s) await s`UPDATE users SET role = ${n.role}, status = ${n.status}, supplier_id = ${n.supplier_id}, password = ${n.password}, name = ${n.name}, phone = ${n.phone}, ver = ${n.ver} WHERE id = ${id}`;
  else Object.assign(cur, n);
}
export async function deleteUser(id: number) {
  const s = await db().catch(() => null);
  if (s) await s`DELETE FROM users WHERE id = ${id}`; else mem.users = mem.users.filter((u) => u.id !== id);
}
