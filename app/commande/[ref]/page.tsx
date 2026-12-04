import Confirm from "./Confirm";
import { getSettings } from "@/lib/data";
export const metadata = { title: "Commande confirmée", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ ref: string }> }) { const s = await getSettings(); return <Confirm refId={(await params).ref} whatsapp={s.whatsapp} />; }
