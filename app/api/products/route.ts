import { loadProducts } from "@/lib/products";
import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const cat = u.searchParams.get("category");
  const q = (u.searchParams.get("q") || "").toLowerCase();
  const max = Number(u.searchParams.get("max") || 0);
  let list = await loadProducts();
  if (cat) list = list.filter((p) => p.category === cat);
  if (q) list = list.filter((p) => (p.name + " " + p.brand + " " + p.tagline).toLowerCase().includes(q));
  if (max) list = list.filter((p) => p.price <= max);
  return ok({ products: list });
}
