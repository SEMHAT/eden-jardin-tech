import { NextResponse } from "next/server";
export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
export const phoneOk = (p: string) => /^[+\d][\d\s.-]{6,18}$/.test(p);
