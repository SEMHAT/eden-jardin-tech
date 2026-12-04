"use client";
import { useState } from "react";
import { Plus, Trash, Storefront } from "@phosphor-icons/react";
import { Product, CATEGORIES, fcfa } from "@/lib/catalog";
import { Drawer, Images, Toggle } from "./ui";
import { api, Supplier, Offer } from "./AdminApp";

const EMPTY: Product = { id: "", slug: "", name: "", brand: "", category: "phones", price: 0, oldPrice: null, images: [], tagline: "", description: "", specs: { "Écran": "", "Stockage": "" },
  scores: { photo: 5, gaming: 5, battery: 5, work: 5, value: 5 }, colors: [], stock: 1, store: "eden", badge: null, customizable: true, published: true, featured: false };
const SC = { photo: "Photo", gaming: "Jeux", battery: "Autonomie", work: "Travail", value: "Rapport qualité-prix" } as const;

export default function ProductEditor({ product, stores, suppliers, offers, defaultMargin, roundTo, onOffers, onClose, onSaved }: { product: Product | null; stores: { id: string; name: string }[]; suppliers: Supplier[]; offers: Offer[]; defaultMargin: number; roundTo: number; onOffers: () => void; onClose: () => void; onSaved: () => void }) {
  const [newOffer, setNewOffer] = useState({ supplier_id: "", cost: "", stock: "1" });
  const [oErr, setOErr] = useState<string | null>(null);
  const [p, setP] = useState<Product>(product ? structuredClone(product) : structuredClone(EMPTY));
  const [specs, setSpecs] = useState<[string, string][]>(Object.entries(p.specs));
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setBusy(true); setErr(null);
    try { await api("/api/admin/products", "POST", { ...p, specs: Object.fromEntries(specs.filter(([k]) => k.trim())) }); onSaved(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Drawer title={product ? `Modifier ${product.name}` : "Nouveau produit"} onClose={onClose}
      footer={<><span className="err small">{err}</span><div className="row" style={{ gap: 8 }}><button className="btn ghost sm" onClick={onClose}>Annuler</button><button className="btn rouge sm" disabled={busy || !p.name} onClick={save}>{busy ? "Enregistrement" : "Enregistrer"}</button></div></>}>
      <div className="field"><span className="label">Photos</span><Images value={p.images} onChange={(v) => set("images", v)} /></div>
      <div className="grid g2">
        <div className="field"><label>Nom</label><input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Galaxy S24 Ultra" /></div>
        <div className="field"><label>Marque</label><input className="input" value={p.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Samsung" /></div>
        <div className="field"><label>Catégorie</label><select className="select" value={p.category} onChange={(e) => set("category", e.target.value as Product["category"])}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
        <div className="field"><label>Boutique</label><select className="select" value={p.store} onChange={(e) => set("store", e.target.value)}>{stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div className="field"><label>Prix fixe (FCFA)</label><input className="input" inputMode="numeric" value={p.price || ""} onChange={(e) => set("price", Number(e.target.value.replace(/\D/g, "")))} /></div>
        <div className="field"><label>Ancien prix, si promotion</label><input className="input" inputMode="numeric" value={p.oldPrice || ""} onChange={(e) => set("oldPrice", Number(e.target.value.replace(/\D/g, "")) || null)} /></div>
        <div className="field"><label>Stock L&rsquo;Eden (en propre)</label><input className="input" inputMode="numeric" value={p.stock} onChange={(e) => set("stock", Number(e.target.value.replace(/\D/g, "")))} /></div>
        <div className="field"><label>Badge (facultatif)</label><input className="input" value={p.badge ?? ""} onChange={(e) => set("badge", e.target.value || null)} placeholder="Bon plan, Nouveau…" /></div>
      </div>
      <div className="field"><label>Accroche</label><input className="input" value={p.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="Une phrase qui donne envie" /></div>
      <div className="field"><label>Description</label><textarea className="textarea" rows={4} value={p.description} onChange={(e) => set("description", e.target.value)} /></div>
      <div className="card flat stack" style={{ padding: 18 }}>
        <span className="label">Prix de vente</span>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className={`chip ${p.pricing !== "manuel" ? "on" : ""}`} onClick={() => set("pricing", "auto")}>Automatique : prix fournisseur + marge</button>
          <button type="button" className={`chip ${p.pricing === "manuel" ? "on" : ""}`} onClick={() => set("pricing", "manuel")}>Prix fixe</button>
        </div>
        {p.pricing !== "manuel" && (() => {
          const live = offers.filter((o) => o.stock > 0); const best = live.length ? Math.min(...live.map((o) => o.cost)) : 0; const m = p.margin ?? defaultMargin;
          const sale = best ? Math.ceil((best * (1 + m / 100)) / roundTo) * roundTo : 0;
          return (<>
            <div className="grid g2">
              <div className="field"><label>Marge de ce produit (%)</label><input className="input" inputMode="decimal" placeholder={`Par défaut : ${defaultMargin} %`} value={p.margin ?? ""} onChange={(e) => set("margin", e.target.value === "" ? null : Number(e.target.value.replace(",", ".")) || 0)} /></div>
              <div className="field"><label>Prix de vente calculé</label><div className="input num" style={{ background: "var(--craie)" }}>{sale ? `${fcfa(sale)} (achat ${fcfa(best)}, marge ${fcfa(sale - best)})` : "Aucune offre en stock : le prix fixe ci-dessus s'applique"}</div></div>
            </div>
          </>);
        })()}
      </div>
      <div className="row" style={{ gap: 22 }}>
        <Toggle checked={p.published} onChange={(v) => set("published", v)} label="En ligne" />
        <Toggle checked={p.featured} onChange={(v) => set("featured", v)} label="À la une" />
        <Toggle checked={p.customizable} onChange={(v) => set("customizable", v)} label="Personnalisable au Studio" />
      </div>
      <div className="field"><span className="label">Fiche technique</span>
        {specs.map(([k, v], i) => (
          <div key={i} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <input className="input" style={{ flex: 1 }} value={k} placeholder="Caractéristique" onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [e.target.value, s[1]] : s)))} />
            <input className="input" style={{ flex: 1.4 }} value={v} placeholder="Valeur" onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [s[0], e.target.value] : s)))} />
            <button type="button" className="icon-btn" onClick={() => setSpecs(specs.filter((_, j) => j !== i))} aria-label="Retirer"><Trash size={16} /></button>
          </div>
        ))}
        <button type="button" className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => setSpecs([...specs, ["", ""]])}><Plus size={14} />Ajouter une ligne</button>
      </div>
      <div className="field"><span className="label">Coloris</span>
        {p.colors.map((c, i) => (
          <div key={i} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <input type="color" value={c.hex} onChange={(e) => set("colors", p.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} style={{ width: 48, height: 46, border: 0, background: "none" }} aria-label="Couleur" />
            <input className="input" value={c.name} placeholder="Nom du coloris" onChange={(e) => set("colors", p.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
            <button type="button" className="icon-btn" onClick={() => set("colors", p.colors.filter((_, j) => j !== i))} aria-label="Retirer"><Trash size={16} /></button>
          </div>
        ))}
        <button type="button" className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => set("colors", [...p.colors, { name: "", hex: "#1b1a17" }])}><Plus size={14} />Ajouter un coloris</button>
      </div>
      <div className="field"><span className="label">Notes Eden sur 10 (servent au conseiller Find your Phone)</span>
        <div className="grid g2">
          {(Object.keys(SC) as (keyof typeof SC)[]).map((k) => (
            <div key={k}><div className="row between small"><span>{SC[k]}</span><b className="num">{p.scores[k]}</b></div>
              <input type="range" min={0} max={10} value={p.scores[k]} onChange={(e) => set("scores", { ...p.scores, [k]: Number(e.target.value) })} /></div>
          ))}
        </div>
      </div>
      {product && (
        <div className="field"><span className="label row" style={{ gap: 6 }}><Storefront size={14} />Offres des fournisseurs (internes, jamais visibles par le client)</span>
          {offers.map((o) => (
            <div key={o.supplier_id} className="row between card" style={{ padding: 12 }}>
              <span className="small"><b>{suppliers.find((x) => x.id === o.supplier_id)?.name ?? o.supplier_id}</b> · achat {fcfa(o.cost)} · stock {o.stock}</span>
              <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} aria-label="Retirer l'offre" onClick={async () => { await api(`/api/admin/offers?product=${product.id}&supplier=${o.supplier_id}`, "DELETE"); onOffers(); }}><Trash size={14} /></button>
            </div>
          ))}
          {suppliers.length ? (
            <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              <select className="select" value={newOffer.supplier_id} onChange={(e) => setNewOffer({ ...newOffer, supplier_id: e.target.value })} aria-label="Fournisseur"><option value="">Fournisseur…</option>{suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              <input className="input" inputMode="numeric" placeholder="Prix d'achat" value={newOffer.cost} onChange={(e) => setNewOffer({ ...newOffer, cost: e.target.value.replace(/\D/g, "") })} />
              <input className="input" inputMode="numeric" placeholder="Stock" style={{ maxWidth: 90 }} value={newOffer.stock} onChange={(e) => setNewOffer({ ...newOffer, stock: e.target.value.replace(/\D/g, "") })} />
              <button type="button" className="btn sm" disabled={!newOffer.supplier_id || !newOffer.cost} onClick={async () => { try { await api("/api/admin/offers", "POST", { product_id: product.id, supplier_id: newOffer.supplier_id, cost: Number(newOffer.cost), stock: Number(newOffer.stock) }); setNewOffer({ supplier_id: "", cost: "", stock: "1" }); setOErr(null); onOffers(); } catch (e) { setOErr((e as Error).message); } }}><Plus size={14} /></button>
            </div>
          ) : <p className="tiny muted">Ajoutez d&rsquo;abord un fournisseur dans l&rsquo;onglet Fournisseurs.</p>}
          {oErr && <p className="err">{oErr}</p>}
          <p className="tiny muted">Le stock affiché aux clients = stock L&rsquo;Eden ci-dessus + stocks des fournisseurs.</p>
        </div>
      )}
    </Drawer>
  );
}
