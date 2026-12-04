"use client";
import { useState } from "react";
import { LockSimple } from "@phosphor-icons/react";
import { Mark } from "@/components/Logo";
export default function Login() {
  const [key, setKey] = useState(""); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key }) });
    setBusy(false);
    if (r.ok) location.reload(); else setErr((await r.json()).error);
  };
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }} data-login>
      <div style={{ display: "grid", placeItems: "center", padding: 24 }}>
        <form onSubmit={go} className="stack" style={{ width: "100%", maxWidth: 380 }}>
          <div className="row" style={{ gap: 10 }}><Mark size={40} /><span className="serif" style={{ fontSize: 28 }}>L&rsquo;Eden</span></div>
          <h1 className="h2" style={{ fontSize: 40 }}>Espace équipe</h1>
          <p className="muted small">Commandes, catalogue, vendeurs, évènements, articles et réglages de la boutique.</p>
          <div className="field"><label htmlFor="k">Clé propriétaire</label><input id="k" type="password" autoComplete="current-password" className="input" value={key} onChange={(e) => setKey(e.target.value)} /></div>
          {err && <p className="err">{err}</p>}
          <button className="btn rouge block" disabled={busy || !key}><LockSimple size={18} />Se connecter avec la clé</button>
          <a href="/connexion" className="btn ghost block">Se connecter avec un compte e-mail</a>
        </form>
      </div>
      <div className="dark login-side" style={{ display: "grid", placeItems: "center", padding: 40 }}><img src="/ill/control-panel.svg" alt="" style={{ maxWidth: 460, width: "100%" }} /></div>
      <style>{`@media (max-width: 860px){ [data-login]{ grid-template-columns: 1fr !important } .login-side{ display:none !important } }`}</style>
    </div>
  );
}
