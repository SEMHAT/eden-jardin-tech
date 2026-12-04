import { getProducts } from "@/lib/data";
import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() { return ok({ products: await getProducts() }); }
