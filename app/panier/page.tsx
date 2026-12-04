import CartClient from "./CartClient";
import { getSettings } from "@/lib/data";
export const metadata = { title: "Panier", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Page() { const s = await getSettings(); return <CartClient fees={{ lome: s.feeLome, grand: s.feeGrand, freeFrom: s.freeFrom }} />; }
