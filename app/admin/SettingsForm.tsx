"use client";
import { useState } from "react";
import { api } from "./AdminApp";
import { Images } from "./ui";

const FIELDS: [string, string, string?][] = [
  ["whatsapp", "Numéro WhatsApp de la boutique", "Format international sans +, ex. 22890000000"],
  ["phone", "Téléphone affiché"], ["email", "E-mail de contact"], ["address", "Adresse"], ["hours", "Horaires"],
  ["announcement", "Bandeau d'annonce en haut du site", "Laissez vide pour le masquer"],
  ["feeLome", "Frais de livraison Lomé (FCFA)"], ["feeGrand", "Frais de livraison Grand Lomé (FCFA)"], ["freeFrom", "Livraison offerte à Lomé dès (FCFA)"],
  ["giftWrap", "Prix de l'écrin cadeau (FCFA)"], ["engraving", "Prix de la gravure (FCFA)"],
  ["defaultMargin", "Marge par défaut (%)", "Appliquée au prix fournisseur ; modifiable produit par produit"], ["roundTo", "Arrondi des prix de vente (FCFA)", "1, 100, 500, 1000 ou 5000"],
];
export default function SettingsForm({ initial, onSaved }: { initial: Record<string, unknown>; onSaved: () => void }) {
  const [v, setV] = useState(initial); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setErr(null); try { await api("/api/admin/settings", "POST", v); onSaved(); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); } };
  return (
    <form onSubmit={save} className="card pad stack" style={{ maxWidth: 860 }}>
      <div className="grid g2">
        {FIELDS.map(([k, l, hint]) => (
          <div key={k} className="field" style={k === "announcement" ? { gridColumn: "1/-1" } : undefined}><label htmlFor={k}>{l}</label>
            <input id={k} className="input" value={String(v[k] ?? "")} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
            {hint && <span className="tiny muted">{hint}</span>}</div>
        ))}
      </div>
      <div className="field"><span className="label">Réalisations du Studio (photos réelles de vos personnalisations, affichées sur la page Studio)</span>
        <Images value={(v.studioGallery as string[]) ?? []} onChange={(x) => setV({ ...v, studioGallery: x })} max={12} /></div>
      {err && <p className="err">{err}</p>}
      <button className="btn rouge" style={{ alignSelf: "flex-start" }} disabled={busy}>{busy ? "Enregistrement" : "Enregistrer les réglages"}</button>
      <p className="tiny muted">Les changements apparaissent sur le site en moins d&rsquo;une minute.</p>
    </form>
  );
}
