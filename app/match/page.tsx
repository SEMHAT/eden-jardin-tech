import { Suspense } from "react";
import MatchClient from "./MatchClient";
import { getProducts } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Match your device", description: "Comparez deux appareils et recevez un conseil clair avant d'acheter." };
export default async function Page() { return <Suspense><MatchClient products={await getProducts()} /></Suspense>; }
