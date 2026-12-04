import GiftsClient from "./GiftsClient";
import { getProducts, getSettings } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Gift Ideas", description: "Des idées cadeaux tech composées selon la personne, l'occasion et votre budget, livrées dans l'écrin Eden." };
export default async function Page() { const [p, s] = await Promise.all([getProducts(), getSettings()]); return <GiftsClient products={p} giftWrap={s.giftWrap} engraving={s.engraving} />; }
