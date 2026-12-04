"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { WhatsappLogo, CheckCircle } from "@phosphor-icons/react";
import { fcfa } from "@/lib/catalog";

type O = { ref: string; total: number; payment: string; status: string; shipping: number; items: { name: string; qty: number; line: number }[]; timeline?: { at: string; label: string }[] };
const PAYTXT: Record<string, string> = {
  mixx: "Un conseiller confirme votre commande, puis vous recevez une demande de paiement Mixx by Yas. Validez-la avec votre code secret, que vous ne communiquez jamais à personne.",
  flooz: "Un conseiller confirme votre commande, puis vous recevez une demande de paiement Flooz. Validez-la avec votre code secret, que vous ne communiquez jamais à personne.",
  livraison: "Un conseiller vous appelle pour confirmer le créneau. Vous payez à la remise, après avoir vérifié l'appareil.",
  whatsapp: "Un conseiller vous écrit sur WhatsApp pour confirmer le stock, la couleur et le créneau.",
};

export default function Confirm({ refId, whatsapp }: { refId: string; whatsapp: string }) {
  const [o, setO] = useState<O | null>(null);
  useEffect(() => { fetch(`/api/orders?ref=${encodeURIComponent(refId)}`).then((r) => (r.ok ? r.json() : null)).then((j) => j && setO(j.order)).catch(() => {}); }, [refId]);
  const waText = o ? encodeURIComponent(`Bonjour L'Eden, je viens de passer la commande ${o.ref} (${o.items.map((i) => `${i.qty} x ${i.name}`).join(", ")}) pour ${fcfa(o.total)}.`) : "";
  return (
    <div className="wrap" style={{ minHeight: "80vh", padding: "50px var(--pad) 100px", display: "grid", placeItems: "center" }}>
      <div className="stack" style={{ maxWidth: 620, textAlign: "center" }}>
        <motion.img src="/ill/order-delivered.svg" alt="" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} style={{ width: 280, margin: "0 auto" }} />
        <span className="tag vert" style={{ margin: "0 auto" }}><CheckCircle size={14} weight="fill" />Commande {refId}</span>
        <h1 className="h1">Merci, c&rsquo;est <em>planté</em>.</h1>
        {o && <>
          <p className="lead" style={{ margin: "0 auto" }}>{PAYTXT[o.payment]}</p>
          <div className="card pad stack" style={{ textAlign: "left" }}>
            {o.items.map((i, k) => <div key={k} className="row between small"><span>{i.qty} x {i.name}</span><span className="num">{fcfa(i.line)}</span></div>)}
            <div className="row between small"><span className="muted">Livraison</span><span className="num">{o.shipping ? fcfa(o.shipping) : "Offerte"}</span></div>
            <div className="line" style={{ margin: "4px 0" }} />
            <div className="row between"><b>Total</b><b className="num">{fcfa(o.total)}</b></div>
            <div className="row between small"><span className="muted">Statut</span><span className="tag">{o.status}</span></div>
            {o.timeline && o.timeline.length > 0 && <div className="tiny muted" style={{ display: "grid", gap: 4, borderTop: "1px solid var(--ligne)", paddingTop: 10 }}>{o.timeline.map((t, k) => <div key={k}>{new Date(t.at).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lome" })} · {t.label}</div>)}</div>}
          </div>
        </>}
        <div className="row" style={{ justifyContent: "center" }}>
          {whatsapp && o && <a className="btn rouge" href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={18} />Écrire sur WhatsApp</a>}
          <Link href="/shop" className="btn ghost">Continuer mes achats</Link>
        </div>
        <p className="tiny muted">Gardez ce lien : il affiche le suivi de votre commande {refId}.</p>
      </div>
    </div>
  );
}
