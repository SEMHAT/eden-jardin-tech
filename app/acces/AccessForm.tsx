"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { UsersThree, Package, Moped, CheckCircle, ArrowRight } from "@phosphor-icons/react";

const ROLES = [
  { id: "fournisseur", t: "Fournisseur", d: "Vous avez du stock : publiez vos prix, recevez les commandes à préparer, suivez vos paiements.", I: Package },
  { id: "livreur", t: "Livreur", d: "Vous livrez à Lomé : recevez vos courses du jour et validez chaque étape depuis votre téléphone.", I: Moped },
  { id: "equipe", t: "Équipe L'Eden", d: "Vous travaillez avec L'Eden : accès au tableau de bord après validation.", I: UsersThree },
];

export default function AccessForm() {
  const sp = useSearchParams();
  const [f, setF] = useState({ role: sp.get("role") && ROLES.some((r) => r.id === sp.get("role")) ? sp.get("role")! : "fournisseur", name: "", email: "", phone: "", password: "", message: "" });
  const [err, setErr] = useState<string | null>(null); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    const r = await fetch("/api/auth/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    setBusy(false); if (r.ok) setDone(true); else setErr((await r.json()).error);
  };
  if (done) return (
    <div className="wrap" style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "60px var(--pad)" }}>
      <div className="stack" style={{ maxWidth: 520, textAlign: "center" }}>
        <img src="/ill/confirmation.svg" alt="" style={{ width: 240, margin: "0 auto" }} />
        <span className="tag vert" style={{ margin: "0 auto" }}><CheckCircle size={14} weight="fill" />Demande envoyée</span>
        <h1 className="h2">Merci, {f.name.split(" ")[0]}.</h1>
        <p className="lead" style={{ margin: "0 auto" }}>L&rsquo;équipe L&rsquo;Eden vérifie votre demande et vous contacte. Dès qu&rsquo;elle est validée, vous vous connectez avec {f.email} et votre mot de passe.</p>
        <Link href="/connexion" className="btn" style={{ margin: "0 auto" }}>Aller à la connexion</Link>
      </div>
    </div>
  );
  return (
    <div className="wrap" style={{ paddingTop: 40, paddingBottom: 100 }}>
      <div className="pagehead stack" style={{ paddingTop: 0 }}>
        <span className="eyebrow">Espace partenaires</span>
        <h1 className="h1">Travailler avec <em>L&rsquo;Eden</em>.</h1>
        <p className="lead">Faites votre demande d&rsquo;accès. Chaque compte est vérifié et activé par L&rsquo;Eden avant la première connexion.</p>
      </div>
      <form onSubmit={send} className="grid" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)", gap: 28, alignItems: "start" }} data-acc>
        <div className="stack" style={{ gap: 10 }}>
          {ROLES.map(({ id, t, d, I }) => (
            <button type="button" key={id} onClick={() => setF({ ...f, role: id })} className={`card ${f.role === id ? "dark" : ""}`} style={{ padding: 20, textAlign: "left", display: "flex", gap: 16, alignItems: "flex-start" }}>
              <span style={{ width: 44, height: 44, borderRadius: 12, display: "grid", placeItems: "center", background: f.role === id ? "var(--pomme)" : "var(--papier-2)", flexShrink: 0 }}><I size={22} color={f.role === id ? "#fff" : "#C8322B"} /></span>
              <span><b className="h3" style={{ fontSize: 18 }}>{t}</b><br /><span className="small" style={{ opacity: .75 }}>{d}</span></span>
            </button>
          ))}
        </div>
        <div className="card pad stack">
          <div className="grid g2">
            <div className="field"><label htmlFor="n">{f.role === "fournisseur" ? "Nom ou nom de la boutique" : "Nom complet"}</label><input id="n" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div className="field"><label htmlFor="p">Téléphone (WhatsApp)</label><input id="p" className="input" required inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="field"><label htmlFor="e">E-mail</label><input id="e" type="email" className="input" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div className="field"><label htmlFor="pw">Mot de passe (8 caractères minimum)</label><input id="pw" type="password" className="input" required minLength={8} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          <div className="field"><label htmlFor="m">{f.role === "fournisseur" ? "Ce que vous vendez, quartier, volumes" : "Un mot pour L'Eden (facultatif)"}</label><textarea id="m" className="textarea" rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
          {err && <p className="err">{err}</p>}
          <button className="btn rouge" disabled={busy}>{busy ? "Envoi" : "Demander l'accès"} <ArrowRight size={16} className="arr" /></button>
          <p className="small muted">Déjà validé ? <Link href="/connexion" style={{ textDecoration: "underline" }}>Se connecter</Link></p>
        </div>
      </form>
      <style>{`@media (max-width: 860px){ [data-acc]{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  );
}
