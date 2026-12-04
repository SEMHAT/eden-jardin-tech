"use client";
import { useCallback, useEffect, useState } from "react";
import { Phone, WhatsappLogo, MapPin, Storefront, User, Package, CheckCircle, Money } from "@phosphor-icons/react";
import { fcfa } from "@/lib/catalog";
import Shell from "./Shell";

type Run = {
  ref: string; status: string; created_at: string; payment: string; total: number; zone: string;
  client: { name: string; phone: string; area: string; note: string };
  pickups: { name: string; address: string; phone: string; items: { name: string; qty: number; color: string; prep: string }[] }[];
};
const PAY: Record<string, string> = { mixx: "Mixx by Yas", flooz: "Flooz", livraison: "À encaisser à la livraison", whatsapp: "Selon accord WhatsApp" };
const tel = (p: string) => p.replace(/[^\d+]/g, "");
const wa = (p: string) => `https://wa.me/${p.replace(/\D/g, "").replace(/^(\d{8})$/, "228$1")}`;
const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + ", Lomé, Togo")}`;

export default function CourierSpace() {
  const [d, setD] = useState<{ me: { name: string }; runs: Run[] } | null>(null);
  const [tab, setTab] = useState("encours");
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(async () => { const r = await fetch("/api/espace/livreur"); if (r.status === 401) location.href = "/connexion"; else setD(await r.json()); }, []);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);
  const step = async (ref: string, s: string, how?: string) => {
    const r = await fetch("/api/espace/livreur", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, step: s, how }) });
    setMsg(r.ok ? "C'est noté" : (await r.json()).error); setTimeout(() => setMsg(null), 2500); load();
  };
  if (!d) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }} className="muted">Chargement</div>;
  const open = d.runs.filter((r) => !["livrée", "payée"].includes(r.status) || (r.status === "livrée" && r.payment === "livraison"));
  const done = d.runs.filter((r) => !open.includes(r));
  const list = tab === "encours" ? open : done;

  return (
    <Shell title="Espace livreur" name={d.me.name} tab={tab} setTab={setTab} tabs={[{ id: "encours", label: "Mes courses", badge: open.length }, { id: "terminees", label: "Terminées" }]}>
      <div className="stack">
        {list.map((r) => (
          <div key={r.ref} className="card">
            <div className="row between" style={{ padding: "14px 18px", background: "var(--papier-2)" }}><b>{r.ref}</b><span className={`tag ${r.status === "prête" ? "rouge" : r.status === "en livraison" ? "noir" : ["livrée", "payée"].includes(r.status) ? "vert" : ""}`}>{r.status}</span></div>
            <div className="stack" style={{ padding: 18 }}>
              <div className="label">1. Récupérer</div>
              {r.pickups.map((p, i) => (
                <div key={i} className="card flat" style={{ padding: 14 }}>
                  <div className="row" style={{ gap: 8 }}><Storefront size={18} color="#C8322B" /><b className="small">{p.name}</b></div>
                  {p.address && <a href={maps(p.address)} target="_blank" rel="noopener noreferrer" className="row tiny muted" style={{ gap: 6, marginTop: 6 }}><MapPin size={14} />{p.address}</a>}
                  <div className="tiny" style={{ marginTop: 6 }}>{p.items.map((it) => <div key={it.name} className="row" style={{ gap: 6 }}><Package size={14} />{it.qty} x {it.name}{it.color ? ` (${it.color})` : ""} · <span className={it.prep === "prêt" ? "okmsg" : "muted"}>{it.prep}</span></div>)}</div>
                  {p.phone && <div className="row" style={{ gap: 8, marginTop: 10 }}><a className="btn ghost sm" href={`tel:${tel(p.phone)}`}><Phone size={14} />Appeler</a></div>}
                </div>
              ))}
              <div className="label">2. Livrer</div>
              <div className="card flat" style={{ padding: 14 }}>
                <div className="row" style={{ gap: 8 }}><User size={18} color="#C8322B" /><b className="small">{r.client.name}</b></div>
                <a href={maps(r.client.area)} target="_blank" rel="noopener noreferrer" className="row tiny muted" style={{ gap: 6, marginTop: 6 }}><MapPin size={14} />{r.zone === "retrait" ? "Retrait au point Eden" : r.client.area}</a>
                {r.client.note && <p className="tiny" style={{ marginTop: 6 }}>« {r.client.note} »</p>}
                <div className="row" style={{ gap: 8, marginTop: 10 }}><a className="btn ghost sm" href={`tel:${tel(r.client.phone)}`}><Phone size={14} />Appeler</a><a className="btn ghost sm" href={wa(r.client.phone)} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={14} />WhatsApp</a></div>
              </div>
              <div className="row between small"><span className="row" style={{ gap: 6 }}><Money size={16} />{PAY[r.payment] ?? r.payment}</span><b className="num">{fcfa(r.total)}</b></div>
              {["confirmée", "en préparation", "prête"].includes(r.status) && <button className="btn block" onClick={() => step(r.ref, "récupérée")}><Package size={18} />J&rsquo;ai récupéré le colis</button>}
              {r.status === "en livraison" && <button className="btn rouge block" onClick={() => step(r.ref, "livrée")}><CheckCircle size={18} />Livrée au client</button>}
              {r.status === "livrée" && r.payment === "livraison" && (
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn block" style={{ flex: 1 }} onClick={() => step(r.ref, "encaissée", "espèces")}>Encaissé en espèces</button>
                  <button className="btn ghost block" style={{ flex: 1 }} onClick={() => step(r.ref, "encaissée", "mobile money")}>Encaissé en mobile money</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {!list.length && <div className="card pad" style={{ textAlign: "center" }}><img src="/ill/delivery-location.svg" alt="" style={{ width: 220, margin: "0 auto 12px" }} /><p className="muted">{tab === "encours" ? "Aucune course pour le moment. L'Eden vous en attribue dès qu'une commande est prête." : "Aucune course terminée."}</p></div>}
      </div>
      {msg && <div className="toast">{msg}</div>}
    </Shell>
  );
}
