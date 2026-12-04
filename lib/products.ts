import { db, mem } from "./db";
import { PRODUCTS, Product } from "./catalog";

export async function loadProducts(): Promise<Product[]> {
  try {
    const s = await db();
    if (s) {
      const rows = (await s`SELECT data, stock FROM products`) as { data: Product; stock: number }[];
      const byId = new Map(rows.map((r) => [r.data.id, { ...r.data, stock: r.stock }]));
      return PRODUCTS.map((p) => byId.get(p.id) ?? p);
    }
  } catch (e) { console.error(e); }
  return PRODUCTS.map((p) => ({ ...p, stock: mem.stock[p.id] ?? p.stock }));
}
