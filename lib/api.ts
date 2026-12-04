import { NextResponse } from "next/server";
import { isAdmin } from "./auth";
export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
export const phoneOk = (p: string) => /^[+\d][\d\s.-]{6,18}$/.test(p);
export const num = (v: unknown, min = 0, max = 100000000) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));
export async function guard() { return (await isAdmin()) ? null : bad("Non autorisé", 401); }
