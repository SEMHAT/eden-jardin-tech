"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { WhatsappLogo, EnvelopeSimple, MapPin, Clock } from "@phosphor-icons/react";
import { Mark } from "./Logo";

type S = { whatsapp: string; email: string; address: string; hours: string; phone: string };
export default function Footer({ s }: { s: S }) {
  const path = usePathname();
  const [v, setV] = useState(""); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  if (path.startsWith("/admin") || path.startsWith("/espace")) return null;
  const sub = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contact: v }) });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, t: "C'est noté, à très vite." } : { ok: false, t: j.error });
    if (r.ok) setV("");
  };
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.5fr) repeat(3, minmax(0,1fr))", gap: 40 }} data-ftr>
          <div className="stack" style={{ maxWidth: 420 }}>
            <div className="row" style={{ gap: 12 }}><Mark size={40} /><span className="serif" style={{ fontSize: 30 }}>L&rsquo;Eden</span></div>
            <p style={{ color: "rgba(245,241,234,.7)" }}>Le jardin de la technologie. Conseil, personnalisation et livraison à Lomé. Paiement Mixx by Yas, Flooz ou à la livraison.</p>
            <form onSubmit={sub} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              <input className="input" placeholder="E-mail ou WhatsApp" value={v} onChange={(e) => setV(e.target.value)} aria-label="E-mail ou numéro WhatsApp" />
              <button className="btn clair">S&rsquo;inscrire</button>
            </form>
            {msg && <p className={msg.ok ? "okmsg" : "err"} style={{ color: msg.ok ? "#9fd3b1" : "#ff9a8f" }}>{msg.t}</p>}
          </div>
          <div><h4>Acheter</h4><ul><li><Link href="/shop">Shop</Link></li><li><Link href="/find">Find your Phone</Link></li><li><Link href="/match">Match your device</Link></li><li><Link href="/cadeaux">Gift Ideas</Link></li></ul></div>
          <div><h4>L&rsquo;Eden</h4><ul><li><Link href="/studio">Studio</Link></li><li><Link href="/acces?role=fournisseur">Devenir fournisseur</Link></li><li><Link href="/connexion">Espace partenaires</Link></li><li><Link href="/media">Eden Média</Link></li><li><Link href="/events">Eden Events</Link></li><li><Link href="/marque">La marque</Link></li></ul></div>
          <div><h4>Contact</h4><ul className="small">
            {s.whatsapp && <li><a className="row" style={{ gap: 8 }} href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={18} />WhatsApp</a></li>}
            {s.email && <li><a className="row" style={{ gap: 8 }} href={`mailto:${s.email}`}><EnvelopeSimple size={18} />{s.email}</a></li>}
            <li className="row" style={{ gap: 8, color: "rgba(245,241,234,.8)" }}><MapPin size={18} />{s.address}</li>
            <li className="row" style={{ gap: 8, color: "rgba(245,241,234,.8)" }}><Clock size={18} />{s.hours}</li>
          </ul></div>
        </div>
        <div className="giant" aria-hidden="true">L&rsquo;Eden</div>
        <div className="row between tiny" style={{ marginTop: 20, color: "rgba(245,241,234,.5)" }}>
          <span>© {new Date().getFullYear()} L&rsquo;Eden · Lomé, Togo</span>
          <span>Prix en FCFA, TVA comprise · Photos Unsplash · Illustrations unDraw</span>
        </div>
      </div>
      <style>{`@media (max-width: 860px){ [data-ftr]{ grid-template-columns: 1fr 1fr !important; } [data-ftr] > :first-child{ grid-column: 1 / -1; } }`}</style>
    </footer>
  );
}
