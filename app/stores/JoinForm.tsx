"use client";
import { useState } from "react";
import { Check, ArrowRight } from "@phosphor-icons/react";
import { fcfa } from "@/lib/catalog";

const PLANS = [
  { id: "graine", n: "Graine", p: 0, f: ["Jusqu'à 10 produits", "Commission de 8 % par vente", "Paiement à la livraison géré par Eden"] },
  { id: "pousse", n: "Pousse", p: 15000, f: ["Produits illimités", "Badge boutique vérifiée", "Commission de 5 %", "Statistiques de visites"], hot: true },
  { id: "arbre", n: "Arbre", p: 45000, f: ["Tout ce qu'offre Pousse", "Mise en avant sur l'accueil", "Une vidéo par mois avec Eden Média", "Accès prioritaire au sourcing import"] },
];

export default function JoinForm() {
  const [f, setF] = useState({ shop: "", name: "", phone: "", area: "", speciality: "", plan: "pousse" });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const r = await fetch("/api/vendors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json(); setBusy(false);
    setMsg(r.ok ? { ok: true, t: "Candidature reçue. L'équipe vous appelle sous 48 h pour vérifier votre boutique." } : { ok: false, t: j.error });
  };
  return (
    <>
      <div className="grid g3">
        {PLANS.map((p) => (
          <button key={p.id} type="button" onClick={() => setF({ ...f, plan: p.id })} className={`card pad stack ${f.plan === p.id ? "dark" : ""}`} style={{ textAlign: "left", borderColor: f.plan === p.id ? "var(--encre)" : undefined }}>
            <div className="row between"><span className="h3">{p.n}</span>{p.hot && <span className="tag rouge">Recommandé</span>}</div>
            <div className="serif num" style={{ fontSize: 40, letterSpacing: "-.04em" }}>{p.p ? fcfa(p.p) : "Gratuit"}<span className="small" style={{ opacity: .6 }}>{p.p ? " / mois" : ""}</span></div>
            <ul style={{ listStyle: "none", display: "grid", gap: 8 }} className="small">{p.f.map((x) => <li key={x} className="row" style={{ gap: 8, flexWrap: "nowrap" }}><Check size={16} color={f.plan === p.id ? "#e9796f" : "#C8322B"} />{x}</li>)}</ul>
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="card pad grid g3" style={{ marginTop: 20 }}>
        {([["shop", "Nom de la boutique", true], ["name", "Votre nom", true], ["phone", "Téléphone ou WhatsApp", true], ["area", "Quartier", false], ["speciality", "Spécialité (téléphones, PC…)", false]] as const).map(([k, l, req]) => (
          <div key={k} className="field"><label htmlFor={k}>{l}</label><input id={k} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} required={req} /></div>
        ))}
        <div className="field" style={{ alignSelf: "end" }}><button className="btn rouge" disabled={busy}>Envoyer ma candidature <ArrowRight size={16} className="arr" /></button></div>
        {msg && <p className={msg.ok ? "okmsg" : "err"} style={{ gridColumn: "1/-1" }}>{msg.t}</p>}
      </form>
    </>
  );
}
