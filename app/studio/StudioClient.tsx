"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Handbag, FloppyDisk, HandSwipeRight, CheckCircle, Camera } from "@phosphor-icons/react";
import type { Kind } from "./StudioScene";
const StudioScene = dynamic(() => import("./StudioScene"), { ssr: false, loading: () => <div className="muted small" style={{ display: "grid", placeItems: "center", height: "100%" }}>Préparation de l&rsquo;aperçu 3D</div> });
import { Product, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

const COLORS = [
  { n: "Rouge pomme", h: "#c8322b" }, { n: "Encre", h: "#1b1a17" }, { n: "Lin", h: "#e2dccf" }, { n: "Forêt", h: "#2f5d46" },
  { n: "Or de Lomé", h: "#b88a3e" }, { n: "Lagune", h: "#2f6f8f" }, { n: "Terre", h: "#8a4b2f" }, { n: "Blanc craie", h: "#f4f1ea" },
];
const FINISHES = [{ id: "mat", n: "Mat velours", x: 0 }, { id: "brillant", n: "Brillant laqué", x: 3000 }, { id: "givre", n: "Verre givré", x: 3000 }];
const PATTERNS = [{ id: "aucun", n: "Uni", x: 0 }, { id: "kente", n: "Bandes tissées", x: 4000 }, { id: "wax", n: "Pois wax", x: 4000 }, { id: "feuilles", n: "Feuillage Eden", x: 4000 }];
const FONTS = [{ id: "serif", n: "Élégante", f: "var(--f-serif), serif" }, { id: "sans", n: "Moderne", f: "var(--f-sans), sans-serif" }];


export default function StudioClient({ products, engraving, gallery }: { products: Product[]; engraving: number; gallery: string[] }) {
  const sp = useSearchParams();
  const [pid, setPid] = useState(products[0]?.id);
  const [color, setColor] = useState(COLORS[0]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [text, setText] = useState("");
  const [font, setFont] = useState(FONTS[0]);
  const [showMark, setShowMark] = useState(true);
  const [saved, setSaved] = useState<string | null>(null);
  const { add } = useCart();

  useEffect(() => { const s = sp.get("p"); const f = products.find((p) => p.slug === s); if (f) setPid(f.id); }, [sp, products]);
  useEffect(() => setSaved(null), [pid, color, finish, pattern, text, font, showMark]);
  const product = products.find((p) => p.id === pid);
  const extra = finish.x + pattern.x + (text.trim() ? engraving : 0);
  const kind: Kind = product?.category === "laptops" ? "laptop" : product?.category === "phones" ? "phone" : product?.category === "tablets" ? "tablet" : "case";


  if (!product) return <div className="wrap section"><p className="muted">Aucun produit personnalisable pour le moment.</p></div>;
  const config = { product: product.name, color: color.n, finish: finish.n, pattern: pattern.n, engraving: text.trim(), font: font.n, mark: showMark };
  const save = async () => {
    const r = await fetch("/api/designs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ product: product.id, config }) });
    const j = await r.json(); if (j.ref) setSaved(j.ref);
    return j.ref as string | undefined;
  };
  const addCart = async () => {
    const ref = saved ?? (await save());
    add({ id: product.id, color: product.colors[0]?.name, snap: { name: product.name, price: product.price, image: product.images[0], slug: product.slug },
      custom: { finish: finish.n, color: color.n, engraving: text.trim() || undefined, pattern: pattern.n, extra, ref } });
  };

  return (
    <div className="wrap" style={{ paddingTop: 28 }}>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", gap: "clamp(24px,4vw,64px)", alignItems: "start" }} data-studio>
        <div className="sticky stack">
          <div className="card flat studio-stage" style={{ height: "min(72vh, 660px)", minHeight: 420, position: "relative", cursor: "grab", touchAction: "none" }}>
            <span className="label" style={{ position: "absolute", top: 18, left: 20, zIndex: 2 }}>Aperçu 3D</span>
            <span className="row tiny muted" style={{ position: "absolute", bottom: 18, left: 20, gap: 6, zIndex: 2 }}><HandSwipeRight size={16} />Faites glisser pour tourner</span>
            <StudioScene kind={kind} look={{ color: color.h, finish: finish.id as "mat" | "brillant" | "givre", pattern: pattern.id, text: text.trim(), font: font.id as "serif" | "sans", mark: showMark }} />
          </div>
          <div className="card row" style={{ padding: 12, gap: 14, flexWrap: "nowrap" }}>
            <div className="ratio" style={{ width: 76, height: 76, borderRadius: 12, flexShrink: 0 }}>{product.images[0] && <Image src={product.images[0]} alt={product.name} fill className="img-cover" sizes="76px" />}</div>
            <div className="small"><b>Votre appareil : {product.name}</b><br /><span className="muted tiny">Neuf et scellé. La personnalisation est réalisée sur sa coque ou sa housse, à Lomé, sous 48 h.</span></div>
          </div>
        </div>

        <div className="stack">
          <span className="eyebrow">Eden Studio</span>
          <h1 className="h1" style={{ fontSize: "clamp(40px,4.6vw,68px)" }}>Rendez-le <em>unique</em>.</h1>
          <div className="field"><label htmlFor="sp">Appareil</label>
            <select id="sp" className="select" value={pid} onChange={(e) => setPid(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.name} · {fcfa(p.price)}</option>)}</select></div>
          <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Coloris · {color.n}</span><div className="row" style={{ gap: 10 }}>{COLORS.map((c) => <button key={c.n} title={c.n} aria-label={c.n} className={`swatch ${color.n === c.n ? "on" : ""}`} style={{ background: c.h }} onClick={() => setColor(c)} />)}</div></div>
          <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Finition</span><div className="row" style={{ gap: 8 }}>{FINISHES.map((f) => <button key={f.id} className={`chip ${finish.id === f.id ? "on" : ""}`} onClick={() => setFinish(f)}>{f.n}{f.x ? ` · +${fcfa(f.x)}` : ""}</button>)}</div></div>
          <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Motif</span><div className="row" style={{ gap: 8 }}>{PATTERNS.map((f) => <button key={f.id} className={`chip ${pattern.id === f.id ? "on" : ""}`} onClick={() => setPattern(f)}>{f.n}</button>)}</div></div>
          <div className="field"><label htmlFor="eng">Gravure laser · +{fcfa(engraving)}</label><input id="eng" className="input" maxLength={18} placeholder="Prénom, initiales, devise" value={text} onChange={(e) => setText(e.target.value)} /></div>
          {text.trim() && <div className="row" style={{ gap: 8 }}>{FONTS.map((f) => <button key={f.id} className={`chip ${font.id === f.id ? "on" : ""}`} style={{ fontFamily: f.f }} onClick={() => setFont(f)}>{f.n}</button>)}</div>}
          <label className="row small" style={{ cursor: "pointer" }}><input type="checkbox" checked={showMark} onChange={(e) => setShowMark(e.target.checked)} /> Ajouter la pomme Eden</label>
          <div className="card pad stack">
            <div className="row between small"><span className="muted">{product.name}</span><span className="num">{fcfa(product.price)}</span></div>
            <div className="row between small"><span className="muted">Personnalisation</span><span className="num">+ {fcfa(extra)}</span></div>
            <div className="line" style={{ margin: "4px 0" }} />
            <div className="row between"><b>Total</b><b className="serif num" style={{ fontSize: 30 }}>{fcfa(product.price + extra)}</b></div>
            <div className="row"><button className="btn rouge" onClick={addCart}><Handbag size={18} />Ajouter au panier</button><button className="btn ghost" onClick={save}><FloppyDisk size={18} />Enregistrer</button></div>
            {saved && <p className="okmsg small row" style={{ gap: 6 }}><CheckCircle size={16} weight="fill" />Création enregistrée, référence {saved}.</p>}
            <p className="muted tiny">Réalisée à Lomé sous 48 h. Un visuel final vous est envoyé sur WhatsApp avant la production.</p>
          </div>
          <Link href={`/produit/${product.slug}`} className="small muted" style={{ textDecoration: "underline" }}>Voir la fiche du {product.name}</Link>
        </div>
      </div>
      {gallery.length > 0 ? (
        <section className="section">
          <div className="head"><h2 className="h2">Réalisations <em>Eden</em></h2><p className="muted" style={{ maxWidth: 360 }}>Des appareils personnalisés par l&rsquo;atelier, photographiés avant la livraison.</p></div>
          <div className="grid g4">{gallery.map((src) => <div key={src} className="ratio" style={{ aspectRatio: "1" }}><Image src={src} alt="Réalisation du Studio Eden" fill className="img-cover" sizes="25vw" /></div>)}</div>
        </section>
      ) : (
        <section className="section" style={{ paddingBottom: 40 }}>
          <div className="card flat row" style={{ padding: 24, gap: 18, flexWrap: "nowrap" }}><Camera size={28} color="#C8322B" /><p className="small">Chaque création vous est envoyée en photo sur WhatsApp avant la livraison : vous validez le résultat réel, pas seulement l&rsquo;aperçu.</p></div>
        </section>
      )}
      <div style={{ height: 60 }} />
      <style>{`@media (max-width: 900px){ [data-studio]{ grid-template-columns: 1fr !important; } [data-studio] .sticky{ position: relative; top: 0 !important; } .studio-stage{ height: 56vh !important; } }`}</style>
    </div>
  );
}
