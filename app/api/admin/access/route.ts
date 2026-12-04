import { ok, bad, guard, clean } from "@/lib/api";
import { getUser, updateUser, deleteUser } from "@/lib/accounts";
import { getSuppliers, saveSupplier } from "@/lib/supply";
import { slugify } from "@/lib/catalog";
export async function PATCH(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json().catch(() => null);
  const u = await getUser(Number(b?.id)); if (!u) return bad("Compte introuvable", 404);
  const action = clean(b?.action, 20);
  if (action === "approve") {
    const role = clean(b?.role, 20) as "admin" | "fournisseur" | "livreur";
    if (!["admin", "fournisseur", "livreur"].includes(role)) return bad("Rôle invalide");
    let supplier_id: string | null = null;
    if (role === "fournisseur") {
      supplier_id = clean(b?.supplierId, 60) || null;
      const all = await getSuppliers();
      if (!supplier_id || !all.some((x) => x.id === supplier_id)) {
        let id = slugify(clean(b?.supplierName, 80) || u.name) || "fournisseur"; if (all.some((x) => x.id === id)) id += "-" + u.id;
        await saveSupplier({ id, name: clean(b?.supplierName, 80) || u.name, phone: u.phone ?? "", area: "", address: "", contact: u.name, notes: "", active: true });
        supplier_id = id;
      }
    }
    await updateUser(u.id, { role, status: "actif", supplier_id }, true);
  } else if (action === "refuse") await updateUser(u.id, { status: "refusé" }, true);
  else if (action === "suspend") await updateUser(u.id, { status: "suspendu" }, true);
  else if (action === "reactivate") await updateUser(u.id, { status: "actif" }, true);
  else if (action === "delete") await deleteUser(u.id);
  else return bad("Action inconnue");
  return ok({ ok: true });
}
