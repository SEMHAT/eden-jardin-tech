import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap" style={{ minHeight: "80vh", display: "grid", placeItems: "center", textAlign: "center", paddingTop: 120 }}>
      <div className="stack"><div className="h-display" style={{ color: "var(--pomme)" }}>404</div><h1 className="h2">Cette allée n&rsquo;a pas encore <em>poussé</em>.</h1><Link href="/" className="btn" style={{ margin: "0 auto" }}>Retour au jardin</Link></div>
    </div>
  );
}
