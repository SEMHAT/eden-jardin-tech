"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash, Gift, ArrowRight, LockSimple, DeviceMobile, Money, WhatsappLogo } from "@phosphor-icons/react";
import { useCart } from "@/components/Cart";
import { fcfa } from "@/lib/catalog";

const PAY = [
  { id: "livraison", n: "À la livraison", d: "Espèces ou mobile money, après avoir vérifié l'appareil.", I: Money },
  { id: "mixx", n: "Mixx by Yas", d: "Demande de paiement envoyée sur votre numéro après confirmation.", I: DeviceMobile },
  { id: "flooz", n: "Flooz", d: "Demande de paiement envoyée sur votre numéro après confirmation.", I: DeviceMobile },
  { id: "whatsapp", n: "Finaliser sur WhatsApp", d: "Un conseiller confirme stock, couleur et créneau avec vous.", I: WhatsappLogo },
];

export default function CartClient({ fees }: { fees: { lome: number; grand: number; freeFrom: number } }) {
  const { items, subtotal, setQty, remove, toggleGift, clear, giftWrap } = useCart();
  const r = useRouter();
  const [f, setF] = useState({ name: "", phone: "", area: "", note: "", zone: "lome", payment: "livraison" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ZONES = [{ id: "lome", n: "Lomé, 24 h", p: subtotal >= fees.freeFrom ? 0 : fees.lome }, { id: "grand_lome", n: "Grand Lomé, 48 h", p: fees.grand }, { id: "retrait", n: "Retrait au point Eden", p: 0 }];
  const ship = ZONES.find((z) => z.id === f.zone)!.p;

  const order = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setBusy(true);
    const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, items: items.map((i) => ({ id: i.id, qty: i.qty, color: i.color, custom: i.custom, gift: i.gift })) }) });
    const j = await res.json(); setBusy(false);
    if (!res.ok) return setErr(j.error || "Erreur, réessayez.");
    clear(); r.push(`/commande/${j.ref}`);
  };

  if (!items.length) return (
    <div className="wrap" style={{ minHeight: "70vh", display: "grid", placeItems: "center", textAlign: "center", padding: "60px var(--pad)" }}>
      <div className="stack" style={{ maxWidth: 520 }}>
        <img src="/ill/add-to-cart.svg" alt="" style={{ width: 260, margin: "0 auto" }} />
        <h1 className="h2">Votre panier est <em>vide</em>.</h1>
        <p className="lead" style={{ margin: "0 auto" }}>Le conseiller vous aide à trouver le bon appareil en cinq questions.</p>
        <div className="row" style={{ justifyContent: "center" }}><Link href="/find" className="btn rouge">Trouver mon téléphone</Link><Link href="/shop" className="btn ghost">Explorer le shop</Link></div>
      </div>
    </div>
  );

  return (
    <div className="wrap" style={{ paddingTop: 40, paddingBottom: 100 }}>
      <span className="eyebrow">Panier</span>
      <h1 className="h1" style={{ margin: "14px 0 36px" }}>Presque <em>à vous</em>.</h1>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.25fr) minmax(0,1fr)", gap: 32, alignItems: "start" }} data-cart>
        <div className="stack">
          <AnimatePresence initial={false}>
            {items.map((i) => {
              const unit = i.snap.price + (i.custom?.extra ?? 0) + (i.gift ? giftWrap : 0);
              return (
                <motion.div key={i.key} layout exit={{ opacity: 0, x: -30 }} className="card" style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 16, padding: 14 }}>
                  <Link href={`/produit/${i.snap.slug}`} className="ratio" style={{ aspectRatio: "1", borderRadius: 14 }}>{i.snap.image && <Image src={i.snap.image} alt={i.snap.name} fill className="img-cover" sizes="96px" />}</Link>
                  <div className="stack" style={{ gap: 6 }}>
                    <div className="row between" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}><b>{i.snap.name}</b><b className="num">{fcfa(unit * i.qty)}</b></div>
                    <div className="tiny muted">{[i.color, i.custom && `Studio : ${i.custom.color}, ${i.custom.finish}${i.custom.pattern && i.custom.pattern !== "Uni" ? `, ${i.custom.pattern}` : ""}${i.custom.engraving ? `, gravure « ${i.custom.engraving} »` : ""}`].filter(Boolean).join(" · ")}</div>
                    <div className="row" style={{ gap: 6, marginTop: 4 }}>
                      <button className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => setQty(i.key, i.qty - 1)} aria-label="Retirer un"><Minus size={14} /></button>
                      <span className="num" style={{ minWidth: 18, textAlign: "center" }}>{i.qty}</span>
                      <button className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => setQty(i.key, i.qty + 1)} aria-label="Ajouter un"><Plus size={14} /></button>
                      <button className={`chip ${i.gift ? "on" : ""}`} style={{ padding: "6px 12px" }} onClick={() => toggleGift(i.key)}><Gift size={14} />Écrin</button>
                      <button className="chip" style={{ padding: "6px 12px" }} onClick={() => remove(i.key)}><Trash size={14} />Retirer</button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        <form onSubmit={order} className="card pad stack sticky">
          <div className="grid g2">
            <div className="field"><label htmlFor="n">Nom complet</label><input id="n" className="input" required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div className="field"><label htmlFor="t">Téléphone</label><input id="t" className="input" required inputMode="tel" autoComplete="tel" placeholder="+228 90 00 00 00" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Livraison</span>
            <div className="row" style={{ gap: 8 }}>{ZONES.map((z) => <button type="button" key={z.id} className={`chip ${f.zone === z.id ? "on" : ""}`} onClick={() => setF({ ...f, zone: z.id })}>{z.n} · {z.p ? fcfa(z.p) : "offert"}</button>)}</div></div>
          {f.zone !== "retrait" && <div className="field"><label htmlFor="a">Quartier et repère</label><input id="a" className="input" required placeholder="Ex. Bè Kpota, à côté de la pharmacie" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></div>}
          <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Paiement</span>
            <div className="stack" style={{ gap: 8 }}>{PAY.map(({ id, n, d, I }) => (
              <label key={id} className="card" style={{ padding: 14, display: "flex", gap: 12, cursor: "pointer", borderColor: f.payment === id ? "var(--encre)" : undefined, borderRadius: 14, alignItems: "flex-start" }}>
                <input type="radio" name="pay" checked={f.payment === id} onChange={() => setF({ ...f, payment: id })} style={{ marginTop: 2 }} />
                <I size={20} color="#C8322B" /><span><b className="small">{n}</b><br /><span className="tiny muted">{d}</span></span>
              </label>))}</div></div>
          <div className="field"><label htmlFor="no">Note pour le livreur (facultatif)</label><textarea id="no" className="textarea" rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
          <div className="line" style={{ margin: "4px 0" }} />
          <div className="row between small"><span className="muted">Sous-total</span><span className="num">{fcfa(subtotal)}</span></div>
          <div className="row between small"><span className="muted">Livraison</span><span className="num">{ship ? fcfa(ship) : "Offerte"}</span></div>
          <div className="row between"><b>Total</b><b className="serif num" style={{ fontSize: 32 }}>{fcfa(subtotal + ship)}</b></div>
          {err && <p className="err">{err}</p>}
          <button className="btn rouge block" disabled={busy}>{busy ? "Envoi en cours" : "Valider la commande"} <ArrowRight size={16} className="arr" /></button>
          <p className="tiny muted row" style={{ gap: 6, flexWrap: "nowrap" }}><LockSimple size={14} />Rien n&rsquo;est prélevé en ligne. Un conseiller confirme avant tout paiement.</p>
        </form>
      </div>
      <style>{`@media (max-width: 900px){ [data-cart]{ grid-template-columns: 1fr !important; } [data-cart] .sticky{ position: relative; top: 0; } }`}</style>
    </div>
  );
}
