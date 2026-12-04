import { Suspense } from "react";
import ShopClient from "./ShopClient";
import { getProducts } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Shop", description: "Smartphones, ordinateurs, audio, montres, tablettes et gaming, livrés en 24 h à Lomé." };
export default async function Page() { const products = await getProducts(); return <Suspense><ShopClient products={products} /></Suspense>; }
