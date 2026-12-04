import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import SupplierSpace from "./SupplierSpace";
import CourierSpace from "./CourierSpace";
export const dynamic = "force-dynamic";
export const metadata = { title: "Mon espace", robots: { index: false } };
export default async function Page() {
  const s = await getSession();
  if (!s) redirect("/connexion");
  if (s.kind === "owner" || s.role === "admin") redirect("/admin");
  return s.role === "fournisseur" ? <SupplierSpace /> : <CourierSpace />;
}
