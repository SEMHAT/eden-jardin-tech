import { Suspense } from "react";
import AccessForm from "./AccessForm";
export const metadata = { title: "Demande d'accès partenaire", robots: { index: false } };
export default function Page() { return <Suspense><AccessForm /></Suspense>; }
