import { Suspense } from "react";
import FindClient from "./FindClient";
export const metadata = { title: "Find your Phone", description: "Le conseiller L'Eden : trouvez l'appareil idéal selon votre budget, vos usages et vos priorités." };
export default function Page() { return <Suspense><FindClient /></Suspense>; }
