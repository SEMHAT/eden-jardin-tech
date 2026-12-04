"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChartPieSlice, Receipt, Package, Storefront, CalendarBlank, Article as ArticleIcon, Users, GearSix, SignOut, ArrowSquareOut,
  WhatsappLogo, Plus, PencilSimple, Trash, DownloadSimple, MagnifyingGlass, Eye, EyeSlash, Star, Check, X, List, Key, Moped, Wallet, ClockCounterClockwise,
} from "@phosphor-icons/react";
import { Mark } from "@/components/Logo";
import { Product, fcfa, catLabel } from "@/lib/catalog";
import type { Article, EdenEvent } from "@/lib/content";
import ProductEditor from "./ProductEditor";
import { EventEditor, ArticleEditor, StoreEditor } from "./Editors";
import SettingsForm from "./SettingsForm";
import { SupplierEditor } from "./Editors";

type Item = { id: string; name: string; qty: number; line: number; price: number; custom?: { engraving?: string; color?: string; finish?: string; pattern?: string } | null; gift?: boolean; color?: string; source: string; cost: number | null; prep: string; paid?: boolean };
type Order = { ref: string; customer: { name: string; phone: string; zone: string; area: string; note: string; shipping: number }; items: Item[]; total: number; payment: string; status: string; courier_id: number | null; timeline: { at: string; label: string; by?: string }[]; created_at: string };
export type Supplier = { id: string; name: string; phone: string; area: string; address: string; contact: string; notes: string; active: boolean };
export type Offer = { product_id: string; supplier_id: string; cost: number; stock: number; updated_at: string };
type UserRow = { id: number; email: string; name: string; phone: string | null; role_requested: string | null; role: string | null; status: string; supplier_id: string | null; message: string | null; created_at: string };
type Vendor = { id: number; shop: string; name: string; phone: string; area: string; speciality: string; plan: string; status: string; created_at: string };
type Store = { id: string; name: string; area: string; tagline: string; phone?: string; verified: boolean; image?: string };
export type Data = {
  db: string; orders: Order[]; rsvps: { event: string; name: string; phone: string; guests: number; created_at: string }[]; vendors: Vendor[];
  newsletter: { contact: string; created_at: string }[]; products: Product[]; events: EdenEvent[]; articles: (Article & { created_at: string })[]; stores: Store[];
  settings: Record<string, unknown>; users: UserRow[]; suppliers: Supplier[]; offers: Offer[]; payouts: { id: number; supplier_id: string; amount: number; created_at: string }[];
  priced: Record<string, { price: number; stock: number }>; me: { name: string; owner: boolean };
};
const SECTIONS = [
  { id: "dash", label: "Tableau de bord", I: ChartPieSlice }, { id: "orders", label: "Commandes", I: Receipt }, { id: "products", label: "Produits", I: Package },
  { id: "vendors", label: "Fournisseurs", I: Storefront }, { id: "access", label: "Accès", I: Key }, { id: "events", label: "Évènements", I: CalendarBlank }, { id: "articles", label: "Articles", I: ArticleIcon },
  { id: "contacts", label: "Abonnés", I: Users }, { id: "settings", label: "Réglages", I: GearSix },
] as const;
type Sec = (typeof SECTIONS)[number]["id"];
const STATUS = ["nouvelle", "confirmée", "en préparation", "prête", "en livraison", "livrée", "payée", "annulée"];
const PAYLABEL: Record<string, string> = { mixx: "Mixx by Yas", flooz: "Flooz", livraison: "À la livraison", whatsapp: "WhatsApp" };
const ZONE: Record<string, string> = { lome: "Lomé", grand_lome: "Grand Lomé", retrait: "Retrait" };
const dt = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lome" });
const wa = (phone: string, text = "") => `https://wa.me/${phone.replace(/\D/g, "").replace(/^(?!228)(\d{8})$/, "228$1")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
const statusTag = (s: string) => (s === "nouvelle" ? "rouge" : s === "livrée" || s === "payée" ? "vert" : s === "annulée" ? "noir" : "");

export async function api(path: string, method = "POST", body?: unknown) {
  const r = await fetch(path, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Erreur");
  return j;
}

export default function AdminApp() {
  const [sec, setSec] = useState<Sec>("dash");
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [editP, setEditP] = useState<Product | "new" | null>(null);
  const [editE, setEditE] = useState<EdenEvent | "new" | null>(null);
  const [editA, setEditA] = useState<(Article & { created_at?: string }) | "new" | null>(null);
  const [editS, setEditS] = useState<Store | "new" | null>(null);
  const [editSup, setEditSup] = useState<Supplier | "new" | null>(null);
  const [approve, setApprove] = useState<Record<number, { role: string; supplierId: string }>>({});
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState("toutes");

  const load = useCallback(async () => {
    try { const r = await fetch("/api/admin/overview"); if (r.status === 401) return location.reload(); setD(await r.json()); } catch (e) { setErr((e as Error).message); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  const run = async (fn: () => Promise<unknown>) => { try { await fn(); await load(); } catch (e) { alertMsg((e as Error).message); } };
  const [flash, setFlash] = useState<string | null>(null);
  const alertMsg = (m: string) => { setFlash(m); setTimeout(() => setFlash(null), 3500); };

  const stats = useMemo(() => {
    if (!d) return null;
    const valid = d.orders.filter((o) => o.status !== "annulée");
    const day = 864e5, now = Date.now();
    const days = Array.from({ length: 14 }, (_, i) => { const start = new Date(now - (13 - i) * day); start.setHours(0, 0, 0, 0); const end = +start + day; const v = valid.filter((o) => +new Date(o.created_at) >= +start && +new Date(o.created_at) < end).reduce((t, o) => t + o.total, 0); return { label: start.toLocaleDateString("fr-FR", { day: "numeric" }), v }; });
    const best = new Map<string, number>(); valid.forEach((o) => o.items.forEach((i) => best.set(i.name, (best.get(i.name) ?? 0) + i.qty)));
    return {
      revenue: valid.reduce((t, o) => t + o.total, 0), count: valid.length, pending: d.orders.filter((o) => o.status === "nouvelle").length,
      avg: valid.length ? valid.reduce((t, o) => t + o.total, 0) / valid.length : 0, days,
      best: [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5), low: d.products.filter((p) => (d.priced[p.id]?.stock ?? p.stock) <= 2),
      vendorsPending: d.users.filter((u) => u.status === "en attente").length,
      margin: valid.reduce((t, o) => t + o.items.reduce((m, i) => m + (i.cost ? (i.price - i.cost) * i.qty : 0), 0), 0),
      due: Object.fromEntries(d.suppliers.map((sp) => [sp.id, d.orders.filter((o) => ["livrée", "payée"].includes(o.status)).reduce((t, o) => t + o.items.filter((i) => i.source === sp.id && !i.paid).reduce((m, i) => m + (i.cost ?? 0) * i.qty, 0), 0)])) as Record<string, number>,
    };
  }, [d]);

  if (err) return <div className="wrap section err">{err}</div>;
  if (!d || !stats) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Mark size={56} /></div>;
  const orders = d.orders.filter((o) => (fStatus === "toutes" || o.status === fStatus) && (o.ref + o.customer.name + o.customer.phone).toLowerCase().includes(q.toLowerCase()));
  const max = Math.max(1, ...stats.days.map((x) => x.v));

  return (
    <div className="adm">
      <aside className={`adm-side ${menu ? "open" : ""}`}>
        <div className="row" style={{ gap: 10, padding: "4px 8px 22px" }}><Mark size={32} /><div><div className="serif" style={{ fontSize: 22, lineHeight: 1 }}>L&rsquo;Eden</div><div className="tiny" style={{ opacity: .55 }}>Espace équipe</div></div></div>
        {SECTIONS.map(({ id, label, I }) => (
          <button key={id} className={`adm-link ${sec === id ? "on" : ""}`} onClick={() => { setSec(id); setMenu(false); }}>
            <I size={19} />{label}
            {id === "orders" && stats.pending > 0 && <span className="adm-badge">{stats.pending}</span>}
            {id === "access" && stats.vendorsPending > 0 && <span className="adm-badge">{stats.vendorsPending}</span>}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <Link href="/" target="_blank" className="adm-link"><ArrowSquareOut size={19} />Voir le site</Link>
        <button className="adm-link" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.reload(); }}><SignOut size={19} />Se déconnecter</button>
        <div className="tiny" style={{ opacity: .45, padding: "10px 12px 0" }}>{d.me.name} · base {d.db}</div>
      </aside>

      <div className="adm-main">
        <div className="adm-top">
          <button className="icon-btn adm-burger" onClick={() => setMenu(!menu)} aria-label="Menu"><List size={20} /></button>
          <h1 className="serif" style={{ fontSize: 30, letterSpacing: "-.03em" }}>{SECTIONS.find((s) => s.id === sec)?.label}</h1>
          <div className="row" style={{ gap: 8 }}>
            {sec === "products" && <button className="btn rouge sm" onClick={() => setEditP("new")}><Plus size={16} />Nouveau produit</button>}
            {sec === "events" && <button className="btn rouge sm" onClick={() => setEditE("new")}><Plus size={16} />Nouvel évènement</button>}
            {sec === "articles" && <button className="btn rouge sm" onClick={() => setEditA("new")}><Plus size={16} />Nouvel article</button>}
            {sec === "vendors" && <button className="btn rouge sm" onClick={() => setEditSup("new")}><Plus size={16} />Nouveau fournisseur</button>}
            {sec === "orders" && <a className="btn ghost sm" href="/api/admin/export?type=orders"><DownloadSimple size={16} />Export CSV</a>}
          </div>
        </div>

        {sec === "dash" && (
          <div className="stack">
            <div className="grid g4">
              {[["Chiffre d'affaires", fcfa(stats.revenue)], ["Marge brute", fcfa(stats.margin)], ["Commandes", String(stats.count)], ["À traiter", String(stats.pending)]].map(([k, v], i) => (
                <div key={k} className="card pad" style={i === 3 && stats.pending ? { background: "var(--pomme)", color: "#fff", borderColor: "var(--pomme)" } : undefined}>
                  <div className="tiny" style={{ opacity: .7, fontWeight: 600 }}>{k}</div><div className="serif num" style={{ fontSize: "clamp(22px,2.1vw,32px)", marginTop: 8, letterSpacing: "-.03em" }}>{v}</div>
                </div>
              ))}
            </div>
            <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }} data-adm2>
              <div className="card pad">
                <div className="row between"><b>Ventes des 14 derniers jours</b><span className="tiny muted">hors commandes annulées</span></div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 180, marginTop: 20 }}>
                  {stats.days.map((x, i) => (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }} title={fcfa(x.v)}>
                      <div style={{ width: "100%", height: `${Math.max(2, (x.v / max) * 100)}%`, background: i === 13 ? "var(--pomme)" : x.v ? "var(--encre)" : "var(--sable)", borderRadius: 6 }} />
                      <span className="tiny muted">{x.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card pad stack">
                <b>Meilleures ventes</b>
                {stats.best.length ? stats.best.map(([n, q]) => <div key={n} className="row between small"><span>{n}</span><span className="tag">{q} vendu{q > 1 ? "s" : ""}</span></div>) : <p className="muted small">Les ventes apparaîtront ici.</p>}
                <div className="line" style={{ margin: "6px 0" }} />
                <b>Stock bas</b>
                {stats.low.length ? stats.low.filter((p) => (d.priced[p.id]?.stock ?? p.stock) <= 2).map((p) => <button key={p.id} className="row between small" onClick={() => setEditP(p)} style={{ textAlign: "left" }}><span>{p.name}</span><span className={`tag ${(d.priced[p.id]?.stock ?? p.stock) === 0 ? "noir" : "rouge"}`}>{d.priced[p.id]?.stock ?? p.stock}</span></button>) : <p className="muted small">Aucun produit en rupture.</p>}
              </div>
            </div>
            <div className="card pad">
              <div className="row between" style={{ marginBottom: 10 }}><b>Dernières commandes</b><button className="small" style={{ color: "var(--pomme)", fontWeight: 600 }} onClick={() => setSec("orders")}>Tout voir</button></div>
              {d.orders.slice(0, 5).map((o) => <div key={o.ref} className="row between small" style={{ padding: "10px 0", borderTop: "1px solid var(--ligne)" }}><span><b>{o.customer.name}</b> <span className="muted">· {o.ref} · {dt(o.created_at)}</span></span><span className="row" style={{ gap: 10 }}><span className="num">{fcfa(o.total)}</span><span className={`tag ${statusTag(o.status)}`}>{o.status}</span></span></div>)}
              {!d.orders.length && <p className="muted small">Aucune commande pour l&rsquo;instant. Elles arrivent ici dès qu&rsquo;un client valide son panier.</p>}
            </div>
          </div>
        )}

        {sec === "orders" && (
          <div className="stack">
            <div className="row">
              <label className="row card" style={{ padding: "0 14px", gap: 8, flex: 1, minWidth: 220, flexWrap: "nowrap" }}><MagnifyingGlass size={16} /><input className="input" style={{ border: 0, background: "transparent", boxShadow: "none" }} placeholder="Référence, nom, téléphone" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <div className="scroller">{["toutes", ...STATUS].map((s) => <button key={s} className={`chip ${fStatus === s ? "on" : ""}`} onClick={() => setFStatus(s)}>{s}</button>)}</div>
            </div>
            {orders.map((o) => (
              <div key={o.ref} className="card pad" style={{ padding: 20 }}>
                <div className="row between" style={{ alignItems: "flex-start" }}>
                  <div><div className="row" style={{ gap: 10 }}><b>{o.customer.name}</b><span className={`tag ${statusTag(o.status)}`}>{o.status}</span></div><div className="tiny muted" style={{ marginTop: 4 }}>{o.ref} · {dt(o.created_at)} · {PAYLABEL[o.payment] ?? o.payment}</div></div>
                  <b className="serif num" style={{ fontSize: 26 }}>{fcfa(o.total)}</b>
                </div>
                <div className="small" style={{ margin: "12px 0", display: "grid", gap: 4 }}>
                  {o.items.map((i, k) => (
                    <div key={k} className="row between" style={{ padding: "8px 10px", background: "var(--papier)", borderRadius: 10, alignItems: "flex-start" }}>
                      <span>{i.qty} x <b>{i.name}</b>{i.color ? ` (${i.color})` : ""}{i.custom ? ` · Studio : ${[i.custom.color, i.custom.finish, i.custom.pattern, i.custom.engraving && `gravure « ${i.custom.engraving} »`].filter(Boolean).join(", ")}` : ""}{i.gift ? " · écrin" : ""}
                        <br /><span className="tiny muted">{i.source === "eden" ? "Stock L'Eden" : `Fournisseur : ${d.suppliers.find((x) => x.id === i.source)?.name ?? i.source}`}{i.cost ? ` · achat ${fcfa(i.cost * i.qty)} · marge ${fcfa((i.price - i.cost) * i.qty)}` : ""}{i.paid ? " · fournisseur réglé" : ""}</span></span>
                      <select className="select" style={{ width: "auto", padding: "6px 10px", fontSize: 13 }} value={i.prep} onChange={(e) => run(() => api("/api/admin/orders", "PATCH", { ref: o.ref, item: k, prep: e.target.value }))} aria-label="Préparation">{["à préparer", "prêt", "indisponible"].map((x) => <option key={x}>{x}</option>)}</select>
                    </div>
                  ))}
                  <div className="muted">{ZONE[o.customer.zone] ?? o.customer.zone}{o.customer.area ? ` · ${o.customer.area}` : ""}{o.customer.note ? ` · « ${o.customer.note} »` : ""}</div>
                </div>
                <div className="row between">
                  <a className="btn ghost sm" href={wa(o.customer.phone, `Bonjour ${o.customer.name}, ici L'Eden. Nous avons bien reçu votre commande ${o.ref}.`)} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={16} />{o.customer.phone}</a>
                  <div className="row" style={{ gap: 8 }}>
                    <label className="row small" style={{ gap: 6 }}><Moped size={18} /><select className="select" style={{ width: "auto", padding: "9px 12px" }} value={o.courier_id ?? ""} onChange={(e) => run(() => api("/api/admin/orders", "PATCH", { ref: o.ref, courier_id: e.target.value || null }))} aria-label="Livreur">
                      <option value="">Aucun livreur</option>{d.users.filter((u) => u.role === "livreur" && u.status === "actif").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
                    <select className="select" style={{ width: "auto", padding: "9px 12px" }} value={o.status} onChange={(e) => run(() => api("/api/admin/orders", "PATCH", { ref: o.ref, status: e.target.value }))} aria-label="Statut">{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
                  </div>
                </div>
                {o.timeline?.length > 0 && <details style={{ marginTop: 10 }}><summary className="tiny muted row" style={{ cursor: "pointer", gap: 6, display: "inline-flex" }}><ClockCounterClockwise size={14} />Historique ({o.timeline.length})</summary>
                  <div className="tiny" style={{ display: "grid", gap: 4, marginTop: 8 }}>{o.timeline.map((t, k) => <div key={k}><span className="muted">{dt(t.at)}</span> · {t.label}{t.by ? <span className="muted"> · {t.by}</span> : null}</div>)}</div></details>}
              </div>
            ))}
            {!orders.length && <div className="card pad" style={{ textAlign: "center" }}><img src="/ill/order-delivered.svg" alt="" style={{ width: 200, margin: "0 auto 12px" }} /><p className="muted">Aucune commande{fStatus !== "toutes" ? ` « ${fStatus} »` : ""}.</p></div>}
          </div>
        )}

        {sec === "products" && (
          <div className="stack">
            <label className="row card" style={{ padding: "0 14px", gap: 8, flexWrap: "nowrap" }}><MagnifyingGlass size={16} /><input className="input" style={{ border: 0, background: "transparent", boxShadow: "none" }} placeholder="Rechercher un produit" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <div className="card" style={{ overflowX: "auto" }}>
              <table className="adm-table">
                <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th /></tr></thead>
                <tbody>
                  {d.products.filter((p) => (p.name + p.brand).toLowerCase().includes(q.toLowerCase())).map((p) => (
                    <tr key={p.id}>
                      <td><div className="row" style={{ gap: 12, flexWrap: "nowrap" }}><span className="ratio" style={{ width: 48, height: 48, borderRadius: 10, flexShrink: 0 }}>{p.images[0] && <img src={p.images[0]} alt="" className="img-cover" style={{ position: "absolute", inset: 0 }} />}</span><span><b>{p.name}</b><br /><span className="tiny muted">{p.brand}</span></span></div></td>
                      <td className="small">{catLabel(p.category)}</td>
                      <td className="num small">{fcfa(d.priced[p.id]?.price ?? p.price)}<br /><span className="tiny muted">{d.offers.filter((o) => o.product_id === p.id).length} offre{d.offers.filter((o) => o.product_id === p.id).length > 1 ? "s" : ""} · {p.pricing === "manuel" ? "prix fixe" : `marge ${p.margin ?? d.settings.defaultMargin} %`}</span></td>
                      <td><span className={`tag ${(d.priced[p.id]?.stock ?? p.stock) === 0 ? "noir" : (d.priced[p.id]?.stock ?? p.stock) <= 2 ? "rouge" : ""}`}>{d.priced[p.id]?.stock ?? p.stock}</span></td>
                      <td className="row" style={{ gap: 6 }}>{p.proposedBy && !p.published && <span className="tag rouge">Proposé</span>}{p.published ? <span className="tag vert"><Eye size={12} />En ligne</span> : <span className="tag"><EyeSlash size={12} />Masqué</span>}{p.featured && <span className="tag"><Star size={12} weight="fill" />Une</span>}</td>
                      <td><div className="row" style={{ gap: 6, flexWrap: "nowrap", justifyContent: "flex-end" }}>
                        <button className="icon-btn" style={{ width: 36, height: 36 }} onClick={() => setEditP(p)} aria-label="Modifier"><PencilSimple size={16} /></button>
                        <button className="icon-btn" style={{ width: 36, height: 36 }} onClick={() => confirm(`Supprimer ${p.name} ?`) && run(() => api(`/api/admin/products?id=${p.id}`, "DELETE"))} aria-label="Supprimer"><Trash size={16} /></button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {sec === "vendors" && (
          <div className="stack">
            <p className="small muted">Les fournisseurs ne sont jamais visibles par les clients. Chaque commande est attribuée au fournisseur qui a le stock au meilleur prix ; vous le réglez après la livraison.</p>
            <div className="grid g3">
              {d.suppliers.map((sp) => {
                const offers = d.offers.filter((o) => o.supplier_id === sp.id); const acc = d.users.filter((u) => u.supplier_id === sp.id && u.status === "actif");
                return (
                  <div key={sp.id} className="card pad stack" style={{ padding: 20 }}>
                    <div className="row between"><b className="h3" style={{ fontSize: 18 }}>{sp.name}</b>{!sp.active && <span className="tag noir">Inactif</span>}</div>
                    <p className="tiny muted">{[sp.area, sp.phone].filter(Boolean).join(" · ") || "Coordonnées à compléter"}<br />{offers.length} produit{offers.length > 1 ? "s" : ""} · {acc.length ? `compte : ${acc.map((u) => u.email).join(", ")}` : "aucun compte"}</p>
                    <div className="row between"><span className="small row" style={{ gap: 6 }}><Wallet size={16} />À régler</span><b className="num">{fcfa(stats.due[sp.id] ?? 0)}</b></div>
                    <div className="row" style={{ gap: 6 }}>
                      <button className="btn ghost sm" onClick={() => setEditSup(sp)}><PencilSimple size={14} />Fiche</button>
                      {sp.phone && <a className="btn ghost sm" href={wa(sp.phone)} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={14} /></a>}
                      {(stats.due[sp.id] ?? 0) > 0 && <button className="btn sm" onClick={() => confirm(`Confirmer le règlement de ${fcfa(stats.due[sp.id])} à ${sp.name} ?`) && run(() => api("/api/admin/payouts", "POST", { supplier_id: sp.id }))}>Marquer réglé</button>}
                    </div>
                  </div>
                );
              })}
            </div>
            {!d.suppliers.length && <div className="card pad" style={{ textAlign: "center" }}><p className="muted">Aucun fournisseur. Créez-en un, ou validez une demande d&rsquo;accès « fournisseur » dans l&rsquo;onglet Accès.</p></div>}
            <b style={{ marginTop: 20 }}>Candidatures de l&rsquo;ancienne page Stores</b>
            {d.vendors.map((v) => (
              <div key={v.id} className="card pad row between" style={{ padding: 18 }}>
                <div><div className="row" style={{ gap: 10 }}><b>{v.shop}</b><span className={`tag ${v.status === "acceptée" ? "vert" : v.status === "refusée" ? "noir" : "rouge"}`}>{v.status}</span><span className="tag">{v.plan}</span></div>
                  <div className="tiny muted" style={{ marginTop: 4 }}>{v.name} · {v.area} · {v.speciality} · {dt(v.created_at)}</div></div>
                <div className="row" style={{ gap: 6 }}>
                  <a className="btn ghost sm" href={wa(v.phone)} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={16} />Appeler</a>
                  {v.status !== "acceptée" && <button className="btn sm" onClick={() => run(() => api("/api/admin/vendors", "PATCH", { id: v.id, status: "acceptée" }))}><Check size={16} />Accepter</button>}
                  {v.status === "en attente" && <button className="btn ghost sm" onClick={() => run(() => api("/api/admin/vendors", "PATCH", { id: v.id, status: "refusée" }))}><X size={16} />Refuser</button>}
                </div>
              </div>
            ))}
            {!d.vendors.length && <p className="muted small">Aucune candidature. Le formulaire est sur la page Stores.</p>}
            <b style={{ marginTop: 20 }}>Boutiques en ligne</b>
            <div className="grid g3">
              {d.stores.map((s) => (
                <div key={s.id} className="card pad stack" style={{ padding: 18 }}>
                  <div className="row between"><b>{s.name}</b>{s.verified && <span className="tag vert">Vérifiée</span>}</div>
                  <p className="tiny muted">{s.area} · {d.products.filter((p) => p.store === s.id).length} produits</p>
                  <div className="row" style={{ gap: 6 }}><button className="btn ghost sm" onClick={() => setEditS(s)}><PencilSimple size={14} />Modifier</button>{s.id !== "eden" && <button className="btn ghost sm" onClick={() => confirm(`Retirer ${s.name} ?`) && run(() => api(`/api/admin/stores?id=${s.id}`, "DELETE"))}><Trash size={14} /></button>}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {sec === "events" && (
          <div className="stack">
            {d.events.map((e) => {
              const n = d.rsvps.filter((r) => r.event === e.id); const seats = n.reduce((t, r) => t + r.guests, 0);
              return (
                <div key={e.id} className="card pad" style={{ padding: 18 }}>
                  <div className="row between">
                    <div><div className="row" style={{ gap: 10 }}><b>{e.title}</b>{e.published === false && <span className="tag">Masqué</span>}</div><div className="tiny muted" style={{ marginTop: 4 }}>{e.date ? dt(e.date) : "Date à annoncer"} · {e.place} · {seats} place{seats > 1 ? "s" : ""} réservée{seats > 1 ? "s" : ""}{e.capacity ? ` sur ${e.capacity}` : ""}</div></div>
                    <div className="row" style={{ gap: 6 }}><button className="btn ghost sm" onClick={() => setEditE(e)}><PencilSimple size={14} />Modifier</button><button className="icon-btn" style={{ width: 36, height: 36 }} onClick={() => confirm(`Supprimer ${e.title} ?`) && run(() => api(`/api/admin/events?id=${e.id}`, "DELETE"))}><Trash size={16} /></button></div>
                  </div>
                  {n.length > 0 && <details style={{ marginTop: 10 }}><summary className="small" style={{ cursor: "pointer" }}>Voir les {n.length} inscrits</summary><div className="small" style={{ display: "grid", gap: 4, marginTop: 8 }}>{n.map((r, i) => <div key={i} className="row between"><span>{r.name} · {r.guests} pl.</span><a href={wa(r.phone)} target="_blank" rel="noopener noreferrer" className="muted">{r.phone}</a></div>)}</div></details>}
                </div>
              );
            })}
            <a className="btn ghost sm" style={{ alignSelf: "flex-start" }} href="/api/admin/export?type=rsvps"><DownloadSimple size={16} />Exporter les inscrits</a>
          </div>
        )}

        {sec === "articles" && (
          <div className="grid g3">
            {d.articles.map((a) => (
              <div key={a.slug} className="card">
                <div className="ratio" style={{ aspectRatio: "16/9", borderRadius: 0 }}>{a.image && <img src={a.image} alt="" className="img-cover" style={{ position: "absolute", inset: 0 }} />}</div>
                <div className="stack" style={{ padding: 18 }}>
                  <div className="row" style={{ gap: 6 }}><span className="tag">{a.kind}</span>{a.published === false && <span className="tag noir">Brouillon</span>}</div>
                  <b>{a.title}</b>
                  <div className="row" style={{ gap: 6 }}><button className="btn ghost sm" onClick={() => setEditA(a)}><PencilSimple size={14} />Modifier</button><button className="icon-btn" style={{ width: 36, height: 36 }} onClick={() => confirm("Supprimer cet article ?") && run(() => api(`/api/admin/articles?slug=${a.slug}`, "DELETE"))}><Trash size={16} /></button></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {sec === "access" && (
          <div className="stack">
            <p className="small muted">Les partenaires demandent un accès sur <b>eden.eledji.com/acces</b> avec leur e-mail. Vous choisissez leur rôle ici ; ils se connectent ensuite sur <b>/connexion</b>.</p>
            {d.users.map((u) => {
              const a = approve[u.id] ?? { role: u.role ?? (u.role_requested === "equipe" ? "admin" : u.role_requested ?? "fournisseur"), supplierId: u.supplier_id ?? "" };
              return (
                <div key={u.id} className="card pad" style={{ padding: 18 }}>
                  <div className="row between" style={{ alignItems: "flex-start" }}>
                    <div><div className="row" style={{ gap: 8 }}><b>{u.name}</b><span className={`tag ${u.status === "en attente" ? "rouge" : u.status === "actif" ? "vert" : "noir"}`}>{u.status}</span>{u.role && <span className="tag">{u.role === "admin" ? "équipe" : u.role}</span>}</div>
                      <div className="tiny muted" style={{ marginTop: 4 }}>{u.email} · {u.phone} · demande : {u.role_requested} · {dt(u.created_at)}</div>
                      {u.message && <p className="small" style={{ marginTop: 6 }}>« {u.message} »</p>}</div>
                    {u.phone && <a className="btn ghost sm" href={wa(u.phone)} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={16} /></a>}
                  </div>
                  <div className="row" style={{ gap: 8, marginTop: 12 }}>
                    {u.status !== "actif" ? (<>
                      <select className="select" style={{ width: "auto", padding: "8px 12px" }} value={a.role} onChange={(e) => setApprove({ ...approve, [u.id]: { ...a, role: e.target.value } })} aria-label="Rôle">
                        <option value="admin">Équipe (accès admin)</option><option value="fournisseur">Fournisseur</option><option value="livreur">Livreur</option></select>
                      {a.role === "fournisseur" && <select className="select" style={{ width: "auto", padding: "8px 12px" }} value={a.supplierId} onChange={(e) => setApprove({ ...approve, [u.id]: { ...a, supplierId: e.target.value } })} aria-label="Fournisseur">
                        <option value="">Créer la fiche « {u.name} »</option>{d.suppliers.map((sp) => <option key={sp.id} value={sp.id}>{sp.name}</option>)}</select>}
                      <button className="btn rouge sm" onClick={() => run(() => api("/api/admin/access", "PATCH", { id: u.id, action: "approve", role: a.role, supplierId: a.supplierId }))}><Check size={16} />Accorder l&rsquo;accès</button>
                      {u.status === "en attente" && <button className="btn ghost sm" onClick={() => run(() => api("/api/admin/access", "PATCH", { id: u.id, action: "refuse" }))}><X size={16} />Refuser</button>}
                    </>) : (
                      <button className="btn ghost sm" onClick={() => confirm(`Suspendre l'accès de ${u.name} ?`) && run(() => api("/api/admin/access", "PATCH", { id: u.id, action: "suspend" }))}>Suspendre l&rsquo;accès</button>
                    )}
                    {u.status !== "actif" && u.status !== "en attente" && <button className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Supprimer" onClick={() => confirm(`Supprimer définitivement la demande de ${u.name} ?`) && run(() => api("/api/admin/access", "PATCH", { id: u.id, action: "delete" }))}><Trash size={16} /></button>}
                  </div>
                </div>
              );
            })}
            {!d.users.length && <div className="card pad" style={{ textAlign: "center" }}><img src="/ill/login.svg" alt="" style={{ width: 200, margin: "0 auto 12px" }} /><p className="muted">Aucune demande pour l&rsquo;instant. Envoyez le lien eden.eledji.com/acces à vos partenaires.</p></div>}
          </div>
        )}

        {sec === "contacts" && (
          <div className="card pad stack">
            <div className="row between"><b>{d.newsletter.length} abonné{d.newsletter.length > 1 ? "s" : ""} à la newsletter</b><a className="btn ghost sm" href="/api/admin/export?type=newsletter"><DownloadSimple size={16} />Export CSV</a></div>
            {d.newsletter.map((n) => <div key={n.contact} className="row between small" style={{ padding: "8px 0", borderTop: "1px solid var(--ligne)" }}><span>{n.contact}</span><span className="muted tiny">{dt(n.created_at)}</span></div>)}
          </div>
        )}

        {sec === "settings" && <SettingsForm initial={d.settings} onSaved={() => { alertMsg("Réglages enregistrés"); load(); }} />}
      </div>

      {editP && <ProductEditor product={editP === "new" ? null : editP} stores={d.stores} suppliers={d.suppliers} offers={d.offers.filter((o) => editP !== "new" && o.product_id === editP.id)} defaultMargin={Number(d.settings.defaultMargin ?? 15)} roundTo={Number(d.settings.roundTo ?? 500)} onOffers={load} onClose={() => setEditP(null)} onSaved={() => { setEditP(null); alertMsg("Produit enregistré"); load(); }} />}
      {editE && <EventEditor ev={editE === "new" ? null : editE} onClose={() => setEditE(null)} onSaved={() => { setEditE(null); load(); }} />}
      {editA && <ArticleEditor a={editA === "new" ? null : editA} onClose={() => setEditA(null)} onSaved={() => { setEditA(null); load(); }} />}
      {editSup && <SupplierEditor s={editSup === "new" ? null : editSup} onClose={() => setEditSup(null)} onSaved={() => { setEditSup(null); load(); }} />}
      {editS && <StoreEditor s={editS === "new" ? null : editS} onClose={() => setEditS(null)} onSaved={() => { setEditS(null); load(); }} />}
      {flash && <div className="toast">{flash}</div>}

      <style>{`
        .adm { display: grid; grid-template-columns: 250px minmax(0,1fr); min-height: 100vh; background: var(--papier); }
        .adm-side { background: var(--encre); color: var(--papier); padding: 22px 14px; display: flex; flex-direction: column; gap: 2px; position: sticky; top: 0; height: 100vh; }
        .adm-link { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; color: rgba(245,241,234,.72); font-size: 14px; text-align: left; width: 100%; transition: background .2s; }
        .adm-link:hover { background: rgba(245,241,234,.06); color: #fff; }
        .adm-link.on { background: var(--papier); color: var(--encre); font-weight: 600; }
        .adm-badge { margin-left: auto; background: var(--pomme); color: #fff; font-size: 11px; font-weight: 700; border-radius: 10px; padding: 1px 7px; }
        .adm-main { padding: 26px clamp(16px,3vw,40px) 80px; min-width: 0; }
        .adm-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
        .adm-burger { display: none; }
        .adm-table { width: 100%; border-collapse: collapse; min-width: 720px; }
        .adm-table th { text-align: left; font-size: 12px; color: var(--gris); font-weight: 600; padding: 14px 16px; border-bottom: 1px solid var(--ligne); }
        .adm-table td { padding: 12px 16px; border-bottom: 1px solid var(--ligne); vertical-align: middle; }
        .adm-table tr:last-child td { border-bottom: 0; }
        @media (max-width: 900px) {
          .adm { grid-template-columns: 1fr; }
          .adm-side { position: fixed; inset: 0 auto 0 0; width: 260px; z-index: 70; transform: translateX(-100%); transition: transform .35s var(--ease); }
          .adm-side.open { transform: none; box-shadow: 0 0 0 100vmax rgba(0,0,0,.35); }
          .adm-burger { display: inline-grid; }
          [data-adm2] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
