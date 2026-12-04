import { db, mem } from "@/lib/db";
import { guard } from "@/lib/api";
const csv = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(typeof v === "object" && v !== null ? JSON.stringify(v) : v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(";"), ...rows.map((r) => keys.map((k) => esc(r[k])).join(";"))].join("\n");
};
export async function GET(req: Request) {
  const g = await guard(); if (g) return g;
  const type = new URL(req.url).searchParams.get("type") || "orders";
  const s = await db().catch(() => null);
  let rows: any[] = [];
  if (type === "newsletter") rows = s ? await s`SELECT contact, created_at FROM newsletter ORDER BY created_at DESC` : mem.newsletter;
  else if (type === "rsvps") rows = s ? await s`SELECT event, name, phone, guests, created_at FROM rsvps ORDER BY created_at DESC` : mem.rsvps;
  else rows = (s ? await s`SELECT ref, customer, items, total, payment, status, created_at FROM orders ORDER BY created_at DESC` : mem.orders)
      .map((o: any) => ({ ref: o.ref, date: o.created_at, client: o.customer.name, telephone: o.customer.phone, zone: o.customer.zone, adresse: o.customer.area,
        articles: o.items.map((i: any) => `${i.qty}x ${i.name}`).join(", "), total: o.total, paiement: o.payment, statut: o.status }));
  return new Response("﻿" + csv(rows), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="eden-${type}.csv"` } });
}
