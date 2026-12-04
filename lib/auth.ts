import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "eden_admin";
const token = (key: string) => createHmac("sha256", key).update("eden-admin-v1").digest("hex");
export const adminConfigured = () => !!process.env.ADMIN_KEY && process.env.ADMIN_KEY.length >= 6;

export function checkKey(input: string) {
  const key = process.env.ADMIN_KEY || "";
  if (!key) return false;
  const a = Buffer.from(token(input)), b = Buffer.from(token(key));
  return a.length === b.length && timingSafeEqual(a, b);
}
export const sessionValue = () => token(process.env.ADMIN_KEY || "");

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const c = (await cookies()).get(COOKIE)?.value || "";
  const v = sessionValue();
  return c.length === v.length && timingSafeEqual(Buffer.from(c), Buffer.from(v));
}
