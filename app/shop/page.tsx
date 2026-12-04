import { Suspense } from "react";
import ShopClient from "./ShopClient";
export const metadata = { title: "Shop", description: "Smartphones, ordinateurs, audio, montres, tablettes et gaming livrés à Lomé." };
export default function Page() { return <Suspense><ShopClient /></Suspense>; }
