import { Suspense } from "react";
import MatchClient from "./MatchClient";
export const metadata = { title: "Match your device", description: "Comparez deux appareils et recevez un conseil clair avant d'acheter." };
export default function Page() { return <Suspense><MatchClient /></Suspense>; }
