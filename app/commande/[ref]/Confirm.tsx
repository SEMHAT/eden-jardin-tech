"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { fcfa } from "@/lib/catalog";
import { Mark } from "@/components/Logo";

type O = { ref: string; total: number; payment: string; status: string; items: { name: string; qty: number }[] };
const PAYTXT: Record<string, string> = {
  mixx: "Vous allez recevoir une demande de paiement Mixx by Yas sur votre numéro. Validez-la avec votre code secret, sans jamais le communiquer à personne.",
  flooz: "Vous allez recevoir une demande de paiement Flooz sur votre numéro. Validez-la avec votre code secret, sans jamais le communiquer à personne.",
  livraison: "Vous payez à la remise, en espèces ou par mobile money, après avoir vérifié votre article.",
  whatsapp: "Un conseiller vous écrit sur WhatsApp pour confirmer le stock, la couleur et le créneau.",
};

export default function Confirm({ refId }: { refId: string }) {
  const [o, setO] = useState<O | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { fetch(`/api/orders?ref=${encodeURIComponent(refId)}`).then(async (r) => { if (!r.ok) return setMissing(true); const j = await r.json(); setO(j.order); }).catch(() => setMissing(true)); }, [refId]);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP;
  const waText = o ? encodeURIComponent(`Bonjour L'Eden, je viens de passer la commande ${o.ref} (${o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}) pour ${fcfa(o.total)}.`) : "";
  return (
    <div className="wrap" style={{ minHeight: "90vh", paddingTop: 140, paddingBottom: 100, display: "grid", placeItems: "center" }}>
      <div className="stack" style={{ maxWidth: 640, textAlign: "center" }}>
        <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 12 }} style={{ display: "grid", placeItems: "center" }}><Mark size={96} /></motion.div>
        <span className="eyebrow" style={{ justifyContent: "center" }}>Commande {refId}</span>
        <h1 className="h1">Merci, c&rsquo;est <em>planté</em> !</h1>
        {o && <>
          <p className="lead" style={{ margin: "0 auto" }}>{PAYTXT[o.payment]}</p>
          <div className="card pad stack" style={{ textAlign: "left" }}>
            {o.items.map((i, k) => <div key={k} className="row between small"><span>{i.qty}× {i.name}</span></div>)}
            <div className="line" style={{ margin: "6px 0" }} />
            <div className="row between"><b>Total</b><b>{fcfa(o.total)}</b></div>
            <div className="row between small"><span className="muted">Statut</span><span className="tag seve">{o.status}</span></div>
          </div>
        </>}
        {missing && <p className="muted">Votre commande est enregistrée. Gardez la référence {refId} pour le suivi.</p>}
        <div className="row" style={{ justifyContent: "center" }}>
          {wa && o && <a className="btn" href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>}
          <Link href="/shop" className="btn ghost">Continuer mes achats</Link>
        </div>
      </div>
    </div>
  );
}
