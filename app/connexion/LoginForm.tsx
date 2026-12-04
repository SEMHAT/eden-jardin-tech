"use client";
import { useState } from "react";
import Link from "next/link";
import { SignIn } from "@phosphor-icons/react";
export default function LoginForm() {
  const [f, setF] = useState({ email: "", password: "" }); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json(); setBusy(false);
    if (r.ok) location.href = j.role === "admin" ? "/admin" : "/espace"; else setErr(j.error);
  };
  return (
    <div className="wrap" style={{ minHeight: "72vh", display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", alignItems: "center", gap: 40, padding: "50px var(--pad)" }} data-cx>
      <form onSubmit={go} className="card pad stack" style={{ maxWidth: 440, width: "100%" }}>
        <span className="eyebrow">Espace partenaires</span>
        <h1 className="h2" style={{ fontSize: 42 }}>Connexion</h1>
        <p className="muted small">Fournisseurs, livreurs et équipe L&rsquo;Eden.</p>
        <div className="field"><label htmlFor="e">E-mail</label><input id="e" type="email" className="input" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div className="field"><label htmlFor="p">Mot de passe</label><input id="p" type="password" className="input" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {err && <p className="err">{err}</p>}
        <button className="btn rouge block" disabled={busy}><SignIn size={18} />Se connecter</button>
        <p className="small muted">Pas encore d&rsquo;accès ? <Link href="/acces" style={{ textDecoration: "underline" }}>Faire une demande</Link></p>
      </form>
      <img src="/ill/login.svg" alt="" className="ill cx-ill" style={{ maxWidth: 460 }} />
      <style>{`@media (max-width: 860px){ [data-cx]{ grid-template-columns: 1fr !important } .cx-ill{ display:none } }`}</style>
    </div>
  );
}
