"use client";
import { useState } from "react";
import { fcfa } from "@/lib/catalog";

type Data = { db: string; orders: any[]; rsvps: any[]; vendors: any[]; newsletter: any[]; stock?: any };
const ST = ["nouvelle", "confirmée", "en livraison", "livrée", "annulée"];

export default function Admin() {
  const [key, setKey] = useState("");
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = async (e?: React.FormEvent) => {
    e?.preventDefault(); setErr(null);
    const r = await fetch("/api/admin", { headers: { "x-admin-key": key } }); const j = await r.json();
    r.ok ? setD(j) : setErr(j.error);
  };
  const setStatus = async (ref: string, status: string) => {
    await fetch("/api/admin", { method: "PATCH", headers: { "x-admin-key": key, "content-type": "application/json" }, body: JSON.stringify({ ref, status }) }); load();
  };
  return (
    <div className="wrap" style={{ paddingTop: 140, paddingBottom: 100 }}>
      <span className="eyebrow">Espace équipe</span>
      <h1 className="h1" style={{ margin: "16px 0 32px" }}>Tableau de <em>bord</em></h1>
      {!d && <form onSubmit={load} className="row" style={{ maxWidth: 520, flexWrap: "nowrap" }}><input type="password" className="input" placeholder="Clé d'accès (ADMIN_KEY)" value={key} onChange={(e) => setKey(e.target.value)} aria-label="Clé d'accès" /><button className="btn">Entrer</button></form>}
      {err && <p className="err" style={{ marginTop: 12 }}>{err}</p>}
      {d && (
        <div className="stack">
          <div className="grid g4 keep2">
            {[["Commandes", d.orders.length], ["CA (hors annulées)", fcfa(d.orders.filter((o) => o.status !== "annulée").reduce((t, o) => t + o.total, 0))], ["Inscriptions events", d.rsvps.length], ["Candidatures vendeurs", d.vendors.length]].map(([k, v]) => <div key={k as string} className="card pad kpi"><b style={{ fontSize: 40 }}>{v}</b><p className="muted small">{k}</p></div>)}
          </div>
          <p className="mono small muted">Base : {d.db} · Newsletter : {d.newsletter.length} contacts</p>
          <h2 className="h3" style={{ marginTop: 24 }}>Commandes</h2>
          {d.orders.map((o) => (
            <div key={o.ref} className="card pad" style={{ padding: 18 }}>
              <div className="row between"><b>{o.ref}</b><span className="mono small muted">{new Date(o.created_at).toLocaleString("fr-FR")}</span></div>
              <p className="small">{o.customer.name} · {o.customer.phone} · {o.customer.zone} {o.customer.area}</p>
              <p className="small muted">{o.items.map((i: any) => `${i.qty}× ${i.name}${i.custom ? " ✦" : ""}${i.gift ? " 🎁" : ""}`).join(", ")} · {o.payment}</p>
              <div className="row between" style={{ marginTop: 8 }}><b>{fcfa(o.total)}</b>
                <select className="select" style={{ width: "auto", padding: "8px 12px" }} value={o.status} onChange={(e) => setStatus(o.ref, e.target.value)} aria-label="Statut">{ST.map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
          ))}
          <h2 className="h3" style={{ marginTop: 24 }}>Évènements</h2>
          {d.rsvps.map((r, i) => <p key={i} className="small">{r.event} · {r.name} · {r.phone} · {r.guests} pl.</p>)}
          <h2 className="h3" style={{ marginTop: 24 }}>Vendeurs</h2>
          {d.vendors.map((v, i) => <p key={i} className="small">{v.shop} · {v.name} · {v.phone} · {v.area} · {v.plan}</p>)}
        </div>
      )}
    </div>
  );
}
