import { recommend, FinderInput } from "@/lib/finder";
import { getProducts } from "@/lib/data";
import { ok, bad } from "@/lib/api";
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as FinderInput | null;
  if (!body || !body.category || !body.budget) return bad("Paramètres manquants");
  return ok({ results: recommend(body, await getProducts()) });
}
