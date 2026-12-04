"use client";
import { useState } from "react";
import type { Article, EdenEvent } from "@/lib/content";
import { Drawer, Images, Toggle } from "./ui";
import { api } from "./AdminApp";

function Footer({ err, busy, onClose, onSave, ok }: { err: string | null; busy: boolean; onClose: () => void; onSave: () => void; ok: boolean }) {
  return <><span className="err small">{err}</span><div className="row" style={{ gap: 8 }}><button className="btn ghost sm" onClick={onClose}>Annuler</button><button className="btn rouge sm" disabled={busy || !ok} onClick={onSave}>{busy ? "Enregistrement" : "Enregistrer"}</button></div></>;
}
function useSave(path: string, onSaved: () => void) {
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const save = async (body: unknown) => { setBusy(true); setErr(null); try { await api(path, "POST", body); onSaved(); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  return { err, busy, save };
}

export function EventEditor({ ev, onClose, onSaved }: { ev: EdenEvent | null; onClose: () => void; onSaved: () => void }) {
  const [e, setE] = useState<EdenEvent>(ev ?? { id: "", title: "", date: null, place: "Lomé", image: "", kind: "Shopping", blurb: "", capacity: 100, published: true });
  const { err, busy, save } = useSave("/api/admin/events", onSaved);
  const local = e.date ? new Date(new Date(e.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  return (
    <Drawer title={ev ? "Modifier l'évènement" : "Nouvel évènement"} onClose={onClose} footer={<Footer err={err} busy={busy} onClose={onClose} onSave={() => save(e)} ok={!!e.title} />}>
      <div className="field"><span className="label">Image</span><Images value={e.image ? [e.image] : []} onChange={(v) => setE({ ...e, image: v[0] ?? "" })} max={1} /></div>
      <div className="field"><label>Titre</label><input className="input" value={e.title} onChange={(x) => setE({ ...e, title: x.target.value })} /></div>
      <div className="grid g2">
        <div className="field"><label>Date et heure (vide = à annoncer)</label><input type="datetime-local" className="input" value={local} onChange={(x) => setE({ ...e, date: x.target.value ? new Date(x.target.value).toISOString() : null })} /></div>
        <div className="field"><label>Lieu</label><input className="input" value={e.place} onChange={(x) => setE({ ...e, place: x.target.value })} /></div>
        <div className="field"><label>Type</label><input className="input" value={e.kind} onChange={(x) => setE({ ...e, kind: x.target.value })} placeholder="Shopping, Formation, Gala" /></div>
        <div className="field"><label>Places</label><input className="input" inputMode="numeric" value={e.capacity} onChange={(x) => setE({ ...e, capacity: Number(x.target.value.replace(/\D/g, "")) })} /></div>
      </div>
      <div className="field"><label>Présentation</label><textarea className="textarea" rows={4} value={e.blurb} onChange={(x) => setE({ ...e, blurb: x.target.value })} /></div>
      <Toggle checked={e.published !== false} onChange={(v) => setE({ ...e, published: v })} label="Visible sur le site" />
    </Drawer>
  );
}

export function ArticleEditor({ a, onClose, onSaved }: { a: Article | null; onClose: () => void; onSaved: () => void }) {
  const [x, setX] = useState({ slug: a?.slug ?? "", kind: a?.kind ?? "Guide", title: a?.title ?? "", excerpt: a?.excerpt ?? "", image: a?.image ?? "", body: (a?.body ?? []).join("\n\n"), published: a?.published !== false });
  const { err, busy, save } = useSave("/api/admin/articles", onSaved);
  return (
    <Drawer title={a ? "Modifier l'article" : "Nouvel article"} onClose={onClose} footer={<Footer err={err} busy={busy} onClose={onClose} onSave={() => save(x)} ok={!!x.title} />}>
      <div className="field"><span className="label">Image</span><Images value={x.image ? [x.image] : []} onChange={(v) => setX({ ...x, image: v[0] ?? "" })} max={1} /></div>
      <div className="grid g2">
        <div className="field"><label>Rubrique</label><input className="input" value={x.kind} onChange={(e) => setX({ ...x, kind: e.target.value })} placeholder="Guide, Comparatif, Sécurité" /></div>
        <div className="field" style={{ alignSelf: "end" }}><Toggle checked={x.published} onChange={(v) => setX({ ...x, published: v })} label="Publié" /></div>
      </div>
      <div className="field"><label>Titre</label><input className="input" value={x.title} onChange={(e) => setX({ ...x, title: e.target.value })} /></div>
      <div className="field"><label>Chapeau</label><textarea className="textarea" rows={2} value={x.excerpt} onChange={(e) => setX({ ...x, excerpt: e.target.value })} /></div>
      <div className="field"><label>Texte (une ligne vide entre chaque paragraphe)</label><textarea className="textarea" rows={14} value={x.body} onChange={(e) => setX({ ...x, body: e.target.value })} /></div>
    </Drawer>
  );
}

export function StoreEditor({ s, onClose, onSaved }: { s: { id: string; name: string; area: string; tagline: string; phone?: string; verified: boolean; image?: string } | null; onClose: () => void; onSaved: () => void }) {
  const [x, setX] = useState(s ?? { id: "", name: "", area: "Lomé", tagline: "", phone: "", verified: false, image: "" });
  const { err, busy, save } = useSave("/api/admin/stores", onSaved);
  return (
    <Drawer title={s ? `Modifier ${s.name}` : "Nouvelle boutique"} onClose={onClose} footer={<Footer err={err} busy={busy} onClose={onClose} onSave={() => save(x)} ok={!!x.name} />}>
      <div className="field"><span className="label">Photo de la boutique</span><Images value={x.image ? [x.image] : []} onChange={(v) => setX({ ...x, image: v[0] ?? "" })} max={1} /></div>
      <div className="grid g2">
        <div className="field"><label>Nom</label><input className="input" value={x.name} onChange={(e) => setX({ ...x, name: e.target.value })} /></div>
        <div className="field"><label>Quartier</label><input className="input" value={x.area} onChange={(e) => setX({ ...x, area: e.target.value })} /></div>
        <div className="field"><label>Téléphone</label><input className="input" value={x.phone ?? ""} onChange={(e) => setX({ ...x, phone: e.target.value })} /></div>
        <div className="field" style={{ alignSelf: "end" }}><Toggle checked={x.verified} onChange={(v) => setX({ ...x, verified: v })} label="Boutique vérifiée" /></div>
      </div>
      <div className="field"><label>Présentation</label><input className="input" value={x.tagline} onChange={(e) => setX({ ...x, tagline: e.target.value })} /></div>
    </Drawer>
  );
}

export function SupplierEditor({ s, onClose, onSaved }: { s: { id: string; name: string; phone: string; area: string; address: string; contact: string; notes: string; active: boolean } | null; onClose: () => void; onSaved: () => void }) {
  const [x, setX] = useState(s ?? { id: "", name: "", phone: "", area: "", address: "", contact: "", notes: "", active: true });
  const { err, busy, save } = useSave("/api/admin/suppliers", onSaved);
  return (
    <Drawer title={s ? `Fournisseur : ${s.name}` : "Nouveau fournisseur"} onClose={onClose} footer={<Footer err={err} busy={busy} onClose={onClose} onSave={() => save(x)} ok={!!x.name} />}>
      <p className="small muted">Ces informations restent internes : seuls L&rsquo;Eden et les livreurs (adresse de retrait) les voient.</p>
      <div className="grid g2">
        <div className="field"><label>Nom du fournisseur</label><input className="input" value={x.name} onChange={(e) => setX({ ...x, name: e.target.value })} /></div>
        <div className="field"><label>Contact</label><input className="input" value={x.contact} onChange={(e) => setX({ ...x, contact: e.target.value })} /></div>
        <div className="field"><label>Téléphone</label><input className="input" value={x.phone} onChange={(e) => setX({ ...x, phone: e.target.value })} /></div>
        <div className="field"><label>Quartier</label><input className="input" value={x.area} onChange={(e) => setX({ ...x, area: e.target.value })} /></div>
      </div>
      <div className="field"><label>Adresse de retrait (pour les livreurs)</label><input className="input" value={x.address} onChange={(e) => setX({ ...x, address: e.target.value })} placeholder="Grand Marché, boutique 12, à côté de…" /></div>
      <div className="field"><label>Notes internes (délais, conditions, garantie)</label><textarea className="textarea" rows={4} value={x.notes} onChange={(e) => setX({ ...x, notes: e.target.value })} /></div>
      <Toggle checked={x.active} onChange={(v) => setX({ ...x, active: v })} label="Fournisseur actif" />
    </Drawer>
  );
}
