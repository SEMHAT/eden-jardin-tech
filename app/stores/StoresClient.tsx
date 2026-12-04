"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { STORES, PRODUCTS, fcfa } from "@/lib/catalog";
import { SplitTitle } from "@/components/Reveal";

type Post = { id: number; store: string; body: string; likes: number; created_at: string };
const PLANS = [
  { id: "graine", n: "Graine", p: 0, f: ["Vitrine jusqu'à 10 produits", "Fil d'actualités", "Commission 8 % par vente"] },
  { id: "pousse", n: "Pousse", p: 15000, f: ["Produits illimités", "Badge « vérifié »", "Commission 5 %", "Statistiques de visite"], hot: true },
  { id: "arbre", n: "Arbre", p: 45000, f: ["Tout Pousse", "Mise en avant sur l'accueil", "Contenu vidéo par Eden Média", "Accès prioritaire au sourcing import"] },
];
const ago = (d: string) => { const h = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 36e5)); return h < 24 ? `il y a ${h} h` : `il y a ${Math.round(h / 24)} j`; };

export default function StoresClient() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [liked, setLiked] = useState<number[]>([]);
  const [form, setForm] = useState({ shop: "", name: "", phone: "", area: "", speciality: "", plan: "pousse" });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  useEffect(() => { fetch("/api/posts").then((r) => r.json()).then((j) => setPosts(j.posts ?? [])).catch(() => {}); }, []);
  const like = async (id: number) => {
    if (liked.includes(id)) return; setLiked([...liked, id]);
    setPosts((p) => p.map((x) => (x.id === id ? { ...x, likes: x.likes + 1 } : x)));
    fetch("/api/posts", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/vendors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, t: "Candidature reçue ! L'équipe vous rappelle sous 48 h pour activer votre boutique." } : { ok: false, t: j.error });
  };
  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Top des Stores · boutiques pilotes</span>
        <SplitTitle as="h1" className="h1" text="Les boutiques qui font _pousser_ la tech." />
      </div>
      <div className="grid g4 keep2">
        {STORES.map((s, i) => (
          <motion.div key={s.id} className="pcard" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}>
            <div className="ph" style={{ aspectRatio: "3/4" }}><Image src={s.image} alt="" fill sizes="25vw" /></div>
            <div className="tags"><span className="tag">#{i + 1}</span>{s.verified && <span className="tag seve">✓ Vérifiée</span>}</div>
            <div className="info"><div className="name">{s.name}</div><div className="small muted">{s.area} · ★ {s.rating}</div><div className="small" style={{ marginTop: 6 }}>{PRODUCTS.filter((p) => p.store === s.id).length} produits</div></div>
          </motion.div>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>Boutiques de démonstration pour la phase pilote.</p>

      <section className="section grid" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.2fr)", gap: "clamp(24px,5vw,72px)" }} data-st>
        <div className="stack">
          <span className="eyebrow">Le fil des vendeurs</span>
          <h2 className="h2">Ce qui <em>bouge</em> dans les allées.</h2>
          <p className="muted">Arrivages, promos, ateliers : chaque boutique publie ici pour attirer du trafic. Les plus actives remontent dans le classement.</p>
        </div>
        <div className="stack">
          {posts.map((p) => { const s = STORES.find((x) => x.id === p.store); return (
            <div key={p.id} className="card pad" style={{ padding: 22 }}>
              <div className="row between"><b>{s?.name ?? p.store}</b><span className="mono small muted">{ago(p.created_at)}</span></div>
              <p style={{ margin: "10px 0 14px" }}>{p.body}</p>
              <button className={`chip ${liked.includes(p.id) ? "on" : ""}`} onClick={() => like(p.id)} aria-label="J'aime">♥ {p.likes}</button>
            </div>); })}
        </div>
      </section>

      <section id="rejoindre" className="section" style={{ paddingTop: 0 }}>
        <div className="head"><h2 className="h2">Rejoindre <em>le jardin</em></h2><p className="muted" style={{ maxWidth: 380 }}>Abonnement mensuel, sans engagement. Payable par Mixx by Yas ou Flooz.</p></div>
        <div className="grid g3">
          {PLANS.map((p) => (
            <button key={p.id} onClick={() => setForm({ ...form, plan: p.id })} className="card pad stack" style={{ textAlign: "left", borderColor: form.plan === p.id ? "var(--seve)" : undefined }}>
              <div className="row between"><span className="h3">{p.n}</span>{p.hot && <span className="tag seve">Populaire</span>}</div>
              <div className="serif" style={{ fontSize: 44, letterSpacing: "-.04em" }}>{p.p ? fcfa(p.p) : "Gratuit"}<span className="small muted">{p.p ? " / mois" : ""}</span></div>
              <ul style={{ listStyle: "none", display: "grid", gap: 8 }} className="small">{p.f.map((f) => <li key={f}>✓ {f}</li>)}</ul>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="card pad grid g3" style={{ marginTop: 24 }}>
          {([["shop", "Nom de la boutique"], ["name", "Votre nom"], ["phone", "Téléphone / WhatsApp"], ["area", "Quartier"], ["speciality", "Spécialité (téléphones, PC…)"]] as const).map(([k, l]) => (
            <div key={k} className="field"><label htmlFor={k}>{l}</label><input id={k} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={["shop", "name", "phone"].includes(k)} /></div>
          ))}
          <div className="field" style={{ alignSelf: "end" }}><button className="btn">Envoyer ma candidature <span className="arr">→</span></button></div>
          {msg && <p className={msg.ok ? "okmsg" : "err"} style={{ gridColumn: "1/-1" }}>{msg.t}</p>}
        </form>
      </section>
      <style>{`@media (max-width: 860px){ [data-st]{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
