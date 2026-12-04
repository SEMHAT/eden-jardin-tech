"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/Cart";
import { PRODUCTS, fcfa } from "@/lib/catalog";

const ZONES = [{ id: "lome", n: "Lomé (24 h)", p: 1500 }, { id: "grand_lome", n: "Grand Lomé (48 h)", p: 2500 }, { id: "retrait", n: "Retrait au point Eden", p: 0 }];
const PAY = [
  { id: "mixx", n: "Mixx by Yas", d: "Demande de paiement envoyée sur votre numéro après confirmation." },
  { id: "flooz", n: "Flooz (Moov Africa)", d: "Demande de paiement envoyée sur votre numéro après confirmation." },
  { id: "livraison", n: "À la livraison", d: "Espèces ou mobile money à la remise. Vous vérifiez avant de payer." },
  { id: "whatsapp", n: "Finaliser sur WhatsApp", d: "Un conseiller confirme stock, couleur et créneau avec vous." },
];

export default function CartClient() {
  const { items, subtotal, setQty, remove, toggleGift, clear } = useCart();
  const r = useRouter();
  const [f, setF] = useState({ name: "", phone: "", area: "", note: "", zone: "lome", payment: "livraison" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ship = ZONES.find((z) => z.id === f.zone)!.p;

  const order = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setBusy(true);
    const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, items: items.map((i) => ({ id: i.id, qty: i.qty, color: i.color, custom: i.custom, gift: i.gift })) }) });
    const j = await res.json(); setBusy(false);
    if (!res.ok) return setErr(j.error || "Erreur, réessayez.");
    const summary = items.map((i) => `${i.qty}× ${PRODUCTS.find((p) => p.id === i.id)?.name}`).join(", ");
    try { sessionStorage.setItem("eden-last", JSON.stringify({ ref: j.ref, total: j.total, payment: f.payment, summary, name: f.name })); } catch {}
    clear(); r.push(`/commande/${j.ref}`);
  };

  if (!items.length) return (
    <div className="wrap" style={{ minHeight: "80vh", display: "grid", placeItems: "center", textAlign: "center", paddingTop: 120 }}>
      <div className="stack"><div style={{ fontSize: 64 }}>🍎</div><h1 className="h1">Votre panier est <em>vide</em>.</h1><p className="lead" style={{ margin: "0 auto" }}>Le jardin est grand : laissez-vous guider.</p>
        <div className="row" style={{ justifyContent: "center" }}><Link href="/find" className="btn">Trouver mon téléphone</Link><Link href="/shop" className="btn ghost">Explorer le shop</Link></div></div>
    </div>
  );

  return (
    <div className="wrap" style={{ paddingTop: 130, paddingBottom: 100 }}>
      <span className="eyebrow">Panier · {items.length} ligne(s)</span>
      <h1 className="h1" style={{ margin: "16px 0 40px" }}>Presque <em>à vous</em>.</h1>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)", gap: 32, alignItems: "start" }} data-cart>
        <div className="stack">
          <AnimatePresence>
            {items.map((i) => { const p = PRODUCTS.find((x) => x.id === i.id); if (!p) return null; const unit = p.price + (i.custom?.extra ?? 0) + (i.gift ? 3500 : 0); return (
              <motion.div key={i.key} layout exit={{ opacity: 0, x: -40 }} className="card" style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 18, padding: 14 }}>
                <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", aspectRatio: "1" }}><Image src={p.image} alt={p.name} fill className="img-cover" sizes="110px" /></div>
                <div className="stack" style={{ gap: 6 }}>
                  <div className="row between"><b>{p.name}</b><b>{fcfa(unit * i.qty)}</b></div>
                  <div className="small muted">{i.color}{i.custom ? ` · ✦ ${i.custom.color}, ${i.custom.finish}${i.custom.pattern && i.custom.pattern !== "Uni" ? ", " + i.custom.pattern : ""}${i.custom.engraving ? `, gravure « ${i.custom.engraving} »` : ""}` : ""}{i.custom?.ref ? ` · réf. ${i.custom.ref}` : ""}</div>
                  <div className="row" style={{ gap: 8 }}>
                    <button className="chip" onClick={() => setQty(i.key, i.qty - 1)} aria-label="Moins">−</button><span>{i.qty}</span><button className="chip" onClick={() => setQty(i.key, i.qty + 1)} aria-label="Plus">+</button>
                    <button className={`chip ${i.gift ? "on" : ""}`} onClick={() => toggleGift(i.key)}>🎁 Écrin</button>
                    <button className="chip" onClick={() => remove(i.key)}>Retirer</button>
                  </div>
                </div>
              </motion.div>); })}
          </AnimatePresence>
        </div>
        <form onSubmit={order} className="card pad stack sticky">
          <div className="grid g2">
            <div className="field"><label htmlFor="n">Nom</label><input id="n" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div className="field"><label htmlFor="t">Téléphone</label><input id="t" className="input" required inputMode="tel" placeholder="+228 90 00 00 00" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="field"><label>Livraison</label><div className="row" style={{ gap: 8 }}>{ZONES.map((z) => <button type="button" key={z.id} className={`chip ${f.zone === z.id ? "on" : ""}`} onClick={() => setF({ ...f, zone: z.id })}>{z.n}{z.p ? ` · ${fcfa(z.p)}` : ""}</button>)}</div></div>
          {f.zone !== "retrait" && <div className="field"><label htmlFor="a">Quartier et repère</label><input id="a" className="input" placeholder="Ex. Bè Kpota, près de la pharmacie…" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></div>}
          <div className="field"><label>Paiement</label>
            <div className="stack" style={{ gap: 8 }}>{PAY.map((p) => (
              <label key={p.id} className="card" style={{ padding: 14, display: "flex", gap: 12, cursor: "pointer", borderColor: f.payment === p.id ? "var(--seve)" : undefined, borderRadius: 14 }}>
                <input type="radio" name="pay" checked={f.payment === p.id} onChange={() => setF({ ...f, payment: p.id })} style={{ accentColor: "var(--seve)" }} />
                <span><b>{p.n}</b><br /><span className="small muted">{p.d}</span></span>
              </label>))}</div></div>
          <div className="field"><label htmlFor="no">Note (facultatif)</label><textarea id="no" className="textarea" rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
          <div className="line" style={{ margin: "4px 0" }} />
          <div className="row between small"><span className="muted">Sous-total</span><span>{fcfa(subtotal)}</span></div>
          <div className="row between small"><span className="muted">Livraison</span><span>{ship ? fcfa(ship) : "Offerte"}</span></div>
          <div className="row between"><b>Total</b><b className="serif" style={{ fontSize: 34 }}>{fcfa(subtotal + ship)}</b></div>
          {err && <p className="err">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "Envoi…" : "Valider la commande"} <span className="arr">→</span></button>
          <p className="small muted">Aucun paiement n&rsquo;est prélevé en ligne : un conseiller confirme la commande avant tout paiement.</p>
        </form>
      </div>
      <style>{`@media (max-width: 900px){ [data-cart]{ grid-template-columns: 1fr !important; } [data-cart] .sticky{ position: relative; top: 0; } }`}</style>
    </div>
  );
}
