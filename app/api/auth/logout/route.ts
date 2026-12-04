import { NextResponse } from "next/server";
import { COOKIE, USER_COOKIE } from "@/lib/auth";
export async function POST() { const r = NextResponse.json({ ok: true }); r.cookies.delete(COOKIE); r.cookies.delete(USER_COOKIE); return r; }
