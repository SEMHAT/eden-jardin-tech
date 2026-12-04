import { Suspense } from "react";
import StudioClient from "./StudioClient";
export const metadata = { title: "Studio de personnalisation", description: "Coloris, finitions, motifs et gravure : personnalisez votre appareil avant de commander." };
export default function Page() { return <Suspense><StudioClient /></Suspense>; }
