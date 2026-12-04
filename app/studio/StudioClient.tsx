"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Handbag, FloppyDisk, HandSwipeRight, CheckCircle } from "@phosphor-icons/react";
import { Product, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";
import { Mark } from "@/components/Logo";

const COLORS = [
  { n: "Rouge pomme", h: "#c8322b" }, { n: "Encre", h: "#1b1a17" }, { n: "Lin", h: "#e2dccf" }, { n: "Forêt", h: "#2f5d46" },
  { n: "Or de Lomé", h: "#b88a3e" }, { n: "Lagune", h: "#2f6f8f" }, { n: "Terre", h: "#8a4b2f" }, { n: "Blanc craie", h: "#f4f1ea" },
];
const FINISHES = [{ id: "mat", n: "Mat velours", x: 0 }, { id: "brillant", n: "Brillant laqué", x: 3000 }, { id: "givre", n: "Verre givré", x: 3000 }];
const PATTERNS = [{ id: "aucun", n: "Uni", x: 0 }, { id: "kente", n: "Bandes tissées", x: 4000 }, { id: "wax", n: "Pois wax", x: 4000 }, { id: "feuilles", n: "Feuillage Eden", x: 4000 }];
const FONTS = [{ id: "serif", n: "Élégante", f: "var(--f-serif), serif" }, { id: "sans", n: "Moderne", f: "var(--f-sans), sans-serif" }];

function patternCss(id: string, base: string) {
  switch (id) {
    case "kente": return `repeating-linear-gradient(90deg, transparent 0 16px, rgba(184,138,62,.65) 16px 21px, transparent 21px 32px, rgba(27,26,23,.35) 32px 35px), repeating-linear-gradient(0deg, transparent 0 24px, rgba(0,0,0,.14) 24px 28px), ${base}`;
    case "wax": return `radial-gradient(circle at 30% 30%, rgba(255,255,255,.4) 0 6px, transparent 7px) 0 0/28px 28px, radial-gradient(circle at 70% 70%, rgba(0,0,0,.22) 0 8px, transparent 9px) 0 0/28px 28px, ${base}`;
    case "feuilles": return `radial-gradient(ellipse 9px 18px at 50% 50%, rgba(255,255,255,.28) 60%, transparent 62%) 0 0/34px 34px, radial-gradient(ellipse 18px 9px at 50% 50%, rgba(0,0,0,.14) 60%, transparent 62%) 17px 17px/34px 34px, ${base}`;
    default: return base;
  }
}

export default function StudioClient({ products, engraving }: { products: Product[]; engraving: number }) {
  const sp = useSearchParams();
  const [pid, setPid] = useState(products[0]?.id);
  const [color, setColor] = useState(COLORS[0]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [text, setText] = useState("");
  const [font, setFont] = useState(FONTS[0]);
  const [showMark, setShowMark] = useState(true);
  const [rot, setRot] = useState({ x: -6, y: -24 });
  const [saved, setSaved] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const { add } = useCart();

  useEffect(() => { const s = sp.get("p"); const f = products.find((p) => p.slug === s); if (f) setPid(f.id); }, [sp, products]);
  useEffect(() => setSaved(null), [pid, color, finish, pattern, text, font, showMark]);
  const product = products.find((p) => p.id === pid);
  const extra = finish.x + pattern.x + (text.trim() ? engraving : 0);
  const kind = product?.category === "laptops" ? "laptop" : product?.category === "phones" ? "phone" : product?.category === "tablets" ? "tablet" : "case";
  const dims = { phone: [250, 510, 34], laptop: [520, 350, 18], tablet: [360, 480, 22], case: [320, 320, 50] }[kind];

  const bg = useMemo(() => {
    const base = finish.id === "givre" ? `linear-gradient(160deg, ${color.h}e6, ${color.h}a8)` : finish.id === "brillant" ? `linear-gradient(135deg, rgba(255,255,255,.32), transparent 38%, rgba(0,0,0,.22)), ${color.h}` : color.h;
    return patternCss(pattern.id, base);
  }, [color, finish, pattern]);
  const light = ["#e2dccf", "#f4f1ea", "#b88a3e"].includes(color.h);
  const ink = light ? "rgba(27,26,23,.82)" : "rgba(245,241,234,.9)";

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
  const radius = kind === "phone" ? 42 : kind === "case" ? 56 : 20;

  return (
    <div className="wrap" style={{ paddingTop: 28 }}>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", gap: "clamp(24px,4vw,64px)", alignItems: "start" }} data-studio>
        <div className="sticky">
          <div className="card flat studio-stage" style={{ height: "min(76vh, 700px)", minHeight: 420, display: "grid", placeItems: "center", perspective: 1400, touchAction: "none", cursor: "grab" }}
            onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }}
            onPointerMove={(e) => { if (!drag.current) return; const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y; drag.current = { x: e.clientX, y: e.clientY }; setRot((r) => ({ x: Math.max(-35, Math.min(35, r.x - dy * .4)), y: r.y + dx * .5 })); }}
            onPointerUp={() => (drag.current = null)}>
            <span className="label" style={{ position: "absolute", top: 18, left: 20 }}>Aperçu</span>
            <span className="row tiny muted" style={{ position: "absolute", bottom: 18, left: 20, gap: 6 }}><HandSwipeRight size={16} />Glissez pour faire tourner</span>
            <motion.div animate={{ rotateX: rot.x, rotateY: rot.y }} transition={{ type: "spring", stiffness: 80, damping: 18 }}
              style={{ width: dims[0] * 0.78, height: dims[1] * 0.78, position: "relative", transformStyle: "preserve-3d" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: radius, background: bg, transform: `translateZ(${dims[2] * .39}px)`, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.18), 0 40px 70px -24px rgba(27,26,23,.55)", overflow: "hidden", backfaceVisibility: "hidden", transition: "background .5s" }}>
                {kind === "phone" && <div style={{ position: "absolute", top: 18, left: 18, width: 90, height: 90, borderRadius: 26, background: "rgba(0,0,0,.22)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)" }}>
                  {[[13, 13], [49, 13], [13, 49]].map(([x, y], i) => <span key={i} style={{ position: "absolute", left: x, top: y, width: 28, height: 28, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #3a4654, #050607 62%)", boxShadow: "0 0 0 3px rgba(255,255,255,.1)" }} />)}
                </div>}
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", alignContent: "center", gap: 12, color: ink, ["--mark-inner" as string]: light ? "#e2dccf" : color.h }}>
                  {showMark && <Mark size={kind === "laptop" ? 54 : 46} mono />}
                  {text.trim() && <span style={{ fontFamily: font.f, fontSize: kind === "laptop" ? 28 : 22, fontStyle: font.id === "serif" ? "italic" : undefined, fontWeight: font.id === "sans" ? 600 : 400, letterSpacing: font.id === "sans" ? ".08em" : "-.01em", textTransform: font.id === "sans" ? "uppercase" : undefined, textShadow: "0 1px 0 rgba(255,255,255,.14), 0 -1px 0 rgba(0,0,0,.3)" }}>{text}</span>}
                </div>
                {finish.id !== "mat" && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 35%, rgba(255,255,255,.25) 45%, transparent 55%)", mixBlendMode: "overlay" }} />}
              </div>
              <div style={{ position: "absolute", inset: 0, borderRadius: radius, background: "#0c0c0d", transform: `rotateY(180deg) translateZ(${dims[2] * .39}px)`, backfaceVisibility: "hidden", boxShadow: "inset 0 0 0 6px #232325" }}>
                <div style={{ position: "absolute", inset: 12, borderRadius: Math.max(10, radius - 10), background: "linear-gradient(160deg, #f5f1ea, #e2dccf)", display: "grid", placeItems: "center" }}><Mark size={58} /></div>
              </div>
            </motion.div>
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
      <div style={{ height: 100 }} />
      <style>{`@media (max-width: 900px){ [data-studio]{ grid-template-columns: 1fr !important; } [data-studio] .sticky{ position: relative; top: 0 !important; } .studio-stage{ height: 56vh !important; } }`}</style>
    </div>
  );
}
