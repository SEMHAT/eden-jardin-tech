import { Suspense } from "react";
import StudioClient from "./StudioClient";
import { getProducts, getSettings } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Studio de personnalisation", description: "Coloris, finitions, motifs et gravure laser : personnalisez votre appareil avant de commander." };
export default async function Page() {
  const [products, s] = await Promise.all([getProducts(), getSettings()]);
  return <Suspense><StudioClient products={products.filter((p) => p.customizable)} engraving={s.engraving} gallery={s.studioGallery ?? []} /></Suspense>;
}
