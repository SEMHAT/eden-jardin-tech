import { saveSettings, getSettings } from "@/lib/data";
import { ok, guard, clean, num } from "@/lib/api";
import { revalidatePath } from "next/cache";
export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => ({}));
  const cur = await getSettings();
  await saveSettings({ ...cur, whatsapp: clean(b.whatsapp, 20).replace(/\D/g, ""), phone: clean(b.phone, 30), email: clean(b.email, 80), address: clean(b.address, 160), hours: clean(b.hours, 80),
    feeLome: num(b.feeLome, 0, 100000), feeGrand: num(b.feeGrand, 0, 100000), freeFrom: num(b.freeFrom, 0, 100000000), announcement: clean(b.announcement, 140),
    giftWrap: num(b.giftWrap, 0, 100000), engraving: num(b.engraving, 0, 100000),
    defaultMargin: Math.max(0, Math.min(200, Number(b.defaultMargin) || 15)), roundTo: [1, 100, 500, 1000, 5000].includes(Number(b.roundTo)) ? Number(b.roundTo) : 500,
    studioGallery: (Array.isArray(b.studioGallery) ? b.studioGallery : []).map((x: unknown) => clean(x, 300)).filter(Boolean).slice(0, 12) });
  revalidatePath("/", "layout");
  return ok({ ok: true });
}
