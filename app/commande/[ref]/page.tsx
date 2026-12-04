import Confirm from "./Confirm";
export const metadata = { title: "Commande confirmée", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ ref: string }> }) { return <Confirm refId={(await params).ref} />; }
