import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap" style={{ minHeight: "70vh", display: "grid", placeItems: "center", textAlign: "center", padding: "60px var(--pad)" }}>
      <div className="stack"><img src="/ill/the-void.svg" alt="" style={{ width: 260, margin: "0 auto" }} /><h1 className="h2">Cette allée n&rsquo;a pas encore <em>poussé</em>.</h1><Link href="/" className="btn" style={{ margin: "0 auto" }}>Retour au jardin</Link></div>
    </div>
  );
}
