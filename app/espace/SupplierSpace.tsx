"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, X, Plus, Trash, PencilSimple, Package, Wallet, Clock, MagnifyingGlass } from "@phosphor-icons/react";
import { fcfa } from "@/lib/catalog";
import { Images } from "@/app/admin/ui";
import Shell from "./Shell";

type Task = { ref: string; index: number; date: string; orderStatus: string; name: string; qty: number; color: string; custom: { color: string; finish: string; pattern: string } | null; cost: number | null; prep: string; paid: boolean };
type Offer = { product_id: string; cost: number; stock: number; name: string; brand: string; image: string; published: boolean; updated_at: string };
type Data = {
  me: { name: string; email: string }; supplier: { name: string } | null; tasks: Task[]; due: number; pending: number;
  payouts: { id: number; amount: number; created_at: string; items: unknown[] }[]; offers: Offer[];
  catalog: { id: string; name: string; brand: string; category: string; image: string }[]; categories: { id: string; label: string }[];
};
const dt = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lome" });
async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Erreur"); return j;
}

export default function SupplierSpace() {
  const [d, setD] = useState<Data | null>(null);
  const [tab, setTab] = useState("commandes");
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ product_id: string; name: string; cost: string; stock: string } | null>(null);
  const [q, setQ] = useState("");
  const [prop, setProp] = useState({ name: "", brand: "", category: "phones", cost: "", stock: "1", description: "", images: [] as string[] });
  const load = useCallback(async () => { const r = await fetch("/api/espace/fournisseur"); if (r.status === 401) location.href = "/connexion"; else setD(await r.json()); }, []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 3000); };
  const run = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); flash(ok); await load(); } catch (e) { flash((e as Error).message); } };

  const todo = useMemo(() => d?.tasks.filter((t) => t.prep !== "prêt" && !["livrée", "payée"].includes(t.orderStatus)) ?? [], [d]);
  if (!d) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }} className="muted">Chargement</div>;
  const found = q.length > 1 ? d.catalog.filter((p) => (p.name + " " + p.brand).toLowerCase().includes(q.toLowerCase()) && !d.offers.some((o) => o.product_id === p.id)).slice(0, 6) : [];

  return (
    <Shell title={`Espace fournisseur · ${d.supplier?.name ?? ""}`} name={d.me.name} tab={tab} setTab={setTab}
      tabs={[{ id: "commandes", label: "Commandes", badge: todo.length }, { id: "catalogue", label: "Mon catalogue" }, { id: "proposer", label: "Proposer un produit" }, { id: "paiements", label: "Paiements" }]}>
      {tab === "commandes" && (
        <div className="stack">
          <div className="grid g3">
            <div className="card pad"><Package size={22} color="#C8322B" /><div className="serif num" style={{ fontSize: 34, marginTop: 6 }}>{todo.length}</div><div className="small muted">article{todo.length > 1 ? "s" : ""} à préparer</div></div>
            <div className="card pad"><Clock size={22} color="#C8322B" /><div className="serif num" style={{ fontSize: 34, marginTop: 6 }}>{fcfa(d.pending)}</div><div className="small muted">en cours de livraison</div></div>
            <div className="card pad"><Wallet size={22} color="#C8322B" /><div className="serif num" style={{ fontSize: 34, marginTop: 6 }}>{fcfa(d.due)}</div><div className="small muted">à vous régler par L&rsquo;Eden</div></div>
          </div>
          <p className="small muted">Préparez chaque article, puis marquez-le « Prêt » : un livreur L&rsquo;Eden passe le récupérer. Si vous ne l&rsquo;avez plus, dites-le tout de suite.</p>
          {d.tasks.map((t) => (
            <div key={t.ref + t.index} className="card pad" style={{ padding: 18 }}>
              <div className="row between" style={{ alignItems: "flex-start" }}>
                <div><b>{t.qty} x {t.name}</b>{t.color && <span className="muted small"> · {t.color}</span>}
                  <div className="tiny muted" style={{ marginTop: 4 }}>Commande {t.ref} · {dt(t.date)}{t.custom ? ` · à personnaliser par L'Eden (${t.custom.color})` : ""}</div></div>
                <span className={`tag ${t.prep === "prêt" ? "vert" : t.prep === "indisponible" ? "noir" : "rouge"}`}>{["livrée", "payée"].includes(t.orderStatus) ? (t.paid ? "réglé" : "livré") : t.prep}</span>
              </div>
              <div className="row between" style={{ marginTop: 12 }}>
                <span className="small">Votre prix : <b className="num">{fcfa((t.cost ?? 0) * t.qty)}</b></span>
                {!["livrée", "payée", "en livraison"].includes(t.orderStatus) && (
                  <div className="row" style={{ gap: 8 }}>
                    {t.prep !== "prêt" && <button className="btn sm" onClick={() => run(() => call("/api/espace/fournisseur/prep", "PATCH", { ref: t.ref, index: t.index, prep: "prêt" }), "Marqué prêt")}><Check size={16} />Prêt</button>}
                    {t.prep !== "indisponible" && <button className="btn ghost sm" onClick={() => run(() => call("/api/espace/fournisseur/prep", "PATCH", { ref: t.ref, index: t.index, prep: "indisponible" }), "Signalé indisponible")}><X size={16} />Indisponible</button>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {!d.tasks.length && <div className="card pad" style={{ textAlign: "center" }}><img src="/ill/deliveries.svg" alt="" style={{ width: 220, margin: "0 auto 12px" }} /><p className="muted">Aucune commande pour l&rsquo;instant. Elles apparaissent ici dès que L&rsquo;Eden confirme une vente qui vous est attribuée.</p></div>}
        </div>
      )}

      {tab === "catalogue" && (
        <div className="stack">
          <p className="small muted">Indiquez votre prix et votre stock pour chaque produit. L&rsquo;Eden attribue chaque commande au fournisseur qui a le stock et le meilleur prix.</p>
          <label className="card row" style={{ padding: "0 14px", gap: 8, flexWrap: "nowrap" }}><MagnifyingGlass size={16} /><input className="input" style={{ border: 0, background: "transparent", boxShadow: "none" }} placeholder="Ajouter un produit du catalogue L'Eden : iPhone, Galaxy…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {found.map((p) => <button key={p.id} className="card row between" style={{ padding: 12, textAlign: "left" }} onClick={() => { setEdit({ product_id: p.id, name: p.name, cost: "", stock: "1" }); setQ(""); }}><span className="row" style={{ gap: 10 }}>{p.image && <img src={p.image} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} />}<span><b className="small">{p.name}</b><br /><span className="tiny muted">{p.brand}</span></span></span><Plus size={18} /></button>)}
          {q.length > 1 && !found.length && <p className="small muted">Pas dans le catalogue ? Utilisez « Proposer un produit ».</p>}
          {edit && (
            <div className="card pad stack" style={{ borderColor: "var(--encre)" }}>
              <b>{edit.name}</b>
              <div className="grid g2">
                <div className="field"><label>Votre prix (FCFA)</label><input className="input" inputMode="numeric" value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: e.target.value.replace(/\D/g, "") })} /></div>
                <div className="field"><label>Stock disponible</label><input className="input" inputMode="numeric" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value.replace(/\D/g, "") })} /></div>
              </div>
              <div className="row"><button className="btn rouge sm" onClick={() => run(async () => { await call("/api/espace/fournisseur/offer", "POST", { product_id: edit.product_id, cost: Number(edit.cost), stock: Number(edit.stock) }); setEdit(null); }, "Enregistré")}>Enregistrer</button><button className="btn ghost sm" onClick={() => setEdit(null)}>Annuler</button></div>
            </div>
          )}
          <div className="card" style={{ overflowX: "auto" }}>
            {d.offers.map((o) => (
              <div key={o.product_id} className="row between" style={{ padding: "12px 16px", borderBottom: "1px solid var(--ligne)", flexWrap: "nowrap" }}>
                <span className="row" style={{ gap: 12, flexWrap: "nowrap" }}>{o.image ? <img src={o.image} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: "cover" }} /> : <span style={{ width: 44, height: 44, borderRadius: 10, background: "var(--papier-2)" }} />}
                  <span><b className="small">{o.name}</b>{!o.published && <span className="tag" style={{ marginLeft: 6 }}>en vérification</span>}<br /><span className="tiny muted">{fcfa(o.cost)} · stock {o.stock}</span></span></span>
                <span className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                  <button className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Modifier" onClick={() => setEdit({ product_id: o.product_id, name: o.name, cost: String(o.cost), stock: String(o.stock) })}><PencilSimple size={16} /></button>
                  <button className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Retirer" onClick={() => confirm(`Retirer ${o.name} de votre catalogue ?`) && run(() => call(`/api/espace/fournisseur/offer?product=${o.product_id}`, "DELETE"), "Retiré")}><Trash size={16} /></button>
                </span>
              </div>
            ))}
            {!d.offers.length && <p className="muted small" style={{ padding: 18 }}>Votre catalogue est vide. Cherchez un produit ci-dessus pour ajouter votre prix.</p>}
          </div>
        </div>
      )}

      {tab === "proposer" && (
        <div className="card pad stack" style={{ maxWidth: 760 }}>
          <b className="h3">Proposer un nouveau produit</b>
          <p className="small muted">L&rsquo;Eden vérifie la fiche, fixe le prix de vente et la met en ligne. Vous êtes prévenu dès qu&rsquo;elle est publiée.</p>
          <div className="field"><span className="label">Photos réelles du produit</span><Images value={prop.images} onChange={(v) => setProp({ ...prop, images: v })} max={6} /></div>
          <div className="grid g2">
            <div className="field"><label>Nom du produit</label><input className="input" value={prop.name} onChange={(e) => setProp({ ...prop, name: e.target.value })} placeholder="Galaxy A55 5G 256 Go" /></div>
            <div className="field"><label>Marque</label><input className="input" value={prop.brand} onChange={(e) => setProp({ ...prop, brand: e.target.value })} /></div>
            <div className="field"><label>Catégorie</label><select className="select" value={prop.category} onChange={(e) => setProp({ ...prop, category: e.target.value })}>{d.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
            <div className="field"><label>Votre prix (FCFA)</label><input className="input" inputMode="numeric" value={prop.cost} onChange={(e) => setProp({ ...prop, cost: e.target.value.replace(/\D/g, "") })} /></div>
            <div className="field"><label>Stock</label><input className="input" inputMode="numeric" value={prop.stock} onChange={(e) => setProp({ ...prop, stock: e.target.value.replace(/\D/g, "") })} /></div>
          </div>
          <div className="field"><label>Description (état, garantie, caractéristiques)</label><textarea className="textarea" rows={4} value={prop.description} onChange={(e) => setProp({ ...prop, description: e.target.value })} /></div>
          <button className="btn rouge" style={{ alignSelf: "flex-start" }} disabled={!prop.name || !prop.cost}
            onClick={() => run(async () => { await call("/api/espace/fournisseur/propose", "POST", { ...prop, cost: Number(prop.cost), stock: Number(prop.stock) }); setProp({ name: "", brand: "", category: "phones", cost: "", stock: "1", description: "", images: [] }); setTab("catalogue"); }, "Proposition envoyée à L'Eden")}>Envoyer la proposition</button>
        </div>
      )}

      {tab === "paiements" && (
        <div className="stack">
          <div className="grid g2">
            <div className="card pad dark"><div className="small" style={{ opacity: .7 }}>À vous régler maintenant</div><div className="serif num" style={{ fontSize: 40 }}>{fcfa(d.due)}</div><div className="tiny" style={{ opacity: .6 }}>Articles livrés, pas encore payés</div></div>
            <div className="card pad"><div className="small muted">En cours</div><div className="serif num" style={{ fontSize: 40 }}>{fcfa(d.pending)}</div><div className="tiny muted">Payé après la livraison au client</div></div>
          </div>
          <b>Historique des règlements</b>
          {d.payouts.map((p) => <div key={p.id} className="card row between" style={{ padding: 16 }}><span className="small">{dt(p.created_at)} · {p.items.length} article{p.items.length > 1 ? "s" : ""}</span><b className="num">{fcfa(p.amount)}</b></div>)}
          {!d.payouts.length && <p className="small muted">Aucun règlement pour l&rsquo;instant.</p>}
        </div>
      )}
      {msg && <div className="toast">{msg}</div>}
    </Shell>
  );
}
