"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";

export default function Footer() {
  const [v, setV] = useState(""); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const sub = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contact: v }) });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, t: "Bienvenue dans le jardin. On vous écrit bientôt." } : { ok: false, t: j.error });
    if (r.ok) setV("");
  };
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.4fr) repeat(3, minmax(0,1fr))", gap: 40 }} >
          <div className="stack" style={{ maxWidth: 420 }}>
            <Logo size={40} sub />
            <p className="muted">La tech qui pousse au Togo. Conseil, personnalisation et livraison à Lomé, paiement Mixx by Yas, Flooz ou à la livraison.</p>
            <form onSubmit={sub} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              <input className="input" placeholder="E-mail ou WhatsApp" value={v} onChange={(e) => setV(e.target.value)} aria-label="E-mail ou numéro WhatsApp" />
              <button className="btn sm">OK</button>
            </form>
            {msg && <p className={msg.ok ? "okmsg" : "err"}>{msg.t}</p>}
          </div>
          <div><h4>Acheter</h4><ul><li><Link href="/shop">Shop</Link></li><li><Link href="/find">Find your Phone</Link></li><li><Link href="/match">Match your device</Link></li><li><Link href="/panier">Panier</Link></li></ul></div>
          <div><h4>Créer</h4><ul><li><Link href="/studio">Studio de personnalisation</Link></li><li><Link href="/cadeaux">Gift Ideas</Link></li><li><Link href="/stores">Top des Stores</Link></li></ul></div>
          <div><h4>L&rsquo;Eden</h4><ul><li><Link href="/media">Eden Média</Link></li><li><Link href="/events">Eden Events</Link></li><li><Link href="/marque">Charte &amp; DA</Link></li><li><Link href="/admin">Espace équipe</Link></li></ul></div>
        </div>
        <div className="giant" aria-hidden="true">L&rsquo;Eden</div>
        <div className="row between small muted" style={{ marginTop: 24 }}>
          <span>© {new Date().getFullYear()} L&rsquo;Eden · Lomé, Togo</span>
          <span>Catalogue pilote : prix indicatifs en FCFA · photos d&rsquo;illustration Unsplash</span>
        </div>
      </div>
      <style>{`@media (max-width: 860px){ .ftr .grid{ grid-template-columns: 1fr 1fr !important; } .ftr .grid > :first-child{ grid-column: 1 / -1; } }`}</style>
    </footer>
  );
}
