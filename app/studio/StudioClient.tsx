"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { PRODUCTS, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";
import { Mark } from "@/components/Logo";

const COLORS = [
  { n: "Rouge Pomme", h: "#d8262b" }, { n: "Sève", h: "#b6e844" }, { n: "Or de Lomé", h: "#d9b25a" }, { n: "Ivoire", h: "#ece5d8" },
  { n: "Forêt", h: "#173f30" }, { n: "Nuit", h: "#14181a" }, { n: "Lagune", h: "#2f6f8f" }, { n: "Violet Kpalimé", h: "#6a4fd8" },
];
const FINISHES = [{ id: "mat", n: "Mat velours", x: 0 }, { id: "brillant", n: "Brillant laqué", x: 3000 }, { id: "givre", n: "Verre givré", x: 5000 }];
const PATTERNS = [{ id: "aucun", n: "Uni", x: 0 }, { id: "kente", n: "Bandes tissées", x: 4000 }, { id: "wax", n: "Pois wax", x: 4000 }, { id: "circuit", n: "Circuit", x: 4000 }, { id: "feuilles", n: "Feuillage Eden", x: 4000 }];
const FONTS = [{ id: "serif", n: "Élégante", f: "var(--f-serif), serif" }, { id: "sans", n: "Moderne", f: "var(--f-sans), sans-serif" }, { id: "mono", n: "Code", f: "var(--f-mono), monospace" }];

function patternCss(id: string, base: string) {
  switch (id) {
    case "kente": return `repeating-linear-gradient(90deg, transparent 0 14px, rgba(233,196,106,.55) 14px 18px, transparent 18px 28px, rgba(238,43,46,.45) 28px 31px), repeating-linear-gradient(0deg, transparent 0 22px, rgba(0,0,0,.18) 22px 26px), ${base}`;
    case "wax": return `radial-gradient(circle at 25% 25%, rgba(255,255,255,.35) 0 5px, transparent 6px) 0 0/26px 26px, radial-gradient(circle at 75% 75%, rgba(0,0,0,.25) 0 7px, transparent 8px) 0 0/26px 26px, ${base}`;
    case "circuit": return `linear-gradient(90deg, rgba(200,255,77,.35) 1px, transparent 1px) 0 0/34px 34px, linear-gradient(0deg, rgba(200,255,77,.2) 1px, transparent 1px) 0 0/34px 68px, ${base}`;
    case "feuilles": return `radial-gradient(ellipse 10px 20px at 50% 50%, rgba(182,232,68,.45) 60%, transparent 62%) 0 0/36px 36px, radial-gradient(ellipse 20px 10px at 50% 50%, rgba(0,0,0,.18) 60%, transparent 62%) 18px 18px/36px 36px, ${base}`;
    default: return base;
  }
}

export default function StudioClient() {
  const sp = useSearchParams();
  const products = PRODUCTS.filter((p) => p.customizable);
  const [pid, setPid] = useState(products[0].id);
  const [color, setColor] = useState(COLORS[0]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [text, setText] = useState("");
  const [font, setFont] = useState(FONTS[0]);
  const [showMark, setShowMark] = useState(true);
  const [rot, setRot] = useState({ x: -8, y: -22 });
  const [saved, setSaved] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const { add } = useCart();

  useEffect(() => { const s = sp.get("p"); const f = products.find((p) => p.slug === s); if (f) setPid(f.id); }, [sp]); // eslint-disable-line
  const product = PRODUCTS.find((p) => p.id === pid)!;
  const extra = finish.x + pattern.x + (text.trim() ? 7500 : 0);
  const kind = product.category === "laptops" ? "laptop" : product.category === "phones" ? "phone" : product.category === "tablets" ? "tablet" : "case";
  const dims = { phone: [250, 510, 42], laptop: [520, 350, 22], tablet: [360, 480, 26], case: [320, 320, 60] }[kind];

  const bg = useMemo(() => {
    const base = finish.id === "givre" ? `linear-gradient(160deg, ${color.h}cc, ${color.h}88)` : finish.id === "brillant" ? `linear-gradient(135deg, rgba(255,255,255,.35), transparent 35%, rgba(0,0,0,.25)), ${color.h}` : color.h;
    return patternCss(pattern.id, base);
  }, [color, finish, pattern]);
  const light = ["#ece5d8", "#b6e844", "#d9b25a"].includes(color.h);
  const ink = light ? "rgba(20,24,26,.82)" : "rgba(244,239,230,.88)";

  const config = { product: product.name, color: color.n, finish: finish.n, pattern: pattern.n, engraving: text.trim(), font: font.n, mark: showMark };
  const save = async () => {
    const r = await fetch("/api/designs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ product: product.id, config }) });
    const j = await r.json(); if (j.ref) setSaved(j.ref);
    return j.ref as string | undefined;
  };
  const addCart = async () => {
    const ref = saved ?? (await save());
    add({ id: product.id, color: product.colors[0]?.name, custom: { finish: finish.n, color: color.n, engraving: text.trim() || undefined, pattern: pattern.n, extra, ref } });
  };

  return (
    <div className="wrap" style={{ paddingTop: 120 }}>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.25fr) minmax(0,1fr)", gap: "clamp(24px,4vw,64px)", alignItems: "start" }} data-studio>
        <div className="sticky" style={{ top: 100 }}>
          <div className="card" style={{ height: "min(78vh, 720px)", minHeight: 420, display: "grid", placeItems: "center", background: "radial-gradient(circle at 50% 40%, #173328, var(--nuit) 70%)", perspective: 1400, touchAction: "none", cursor: "grab" }}
            onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
            onPointerMove={(e) => { if (!drag.current) return; const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y; drag.current = { x: e.clientX, y: e.clientY }; setRot((r) => ({ x: Math.max(-40, Math.min(40, r.x - dy * .4)), y: r.y + dx * .5 })); }}
            onPointerUp={() => (drag.current = null)}>
            <span className="mono small muted" style={{ position: "absolute", top: 18, left: 20 }}>STUDIO · APERÇU 3D</span>
            <span className="mono small muted" style={{ position: "absolute", bottom: 18, left: 20 }}>↔ glissez pour tourner</span>
            <motion.div animate={{ rotateX: rot.x, rotateY: rot.y }} transition={{ type: "spring", stiffness: 80, damping: 18 }}
              style={{ width: dims[0] * 0.8, height: dims[1] * 0.8, position: "relative", transformStyle: "preserve-3d" }}>
              {/* dos */}
              <div style={{ position: "absolute", inset: 0, borderRadius: kind === "phone" ? 44 : kind === "case" ? 60 : 22, background: bg, transform: `translateZ(${dims[2] / 2 * .8}px)`,
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,.15), 0 40px 80px -20px rgba(0,0,0,.7)", overflow: "hidden", backfaceVisibility: "hidden", transition: "background .5s" }}>
                {kind === "phone" && <div style={{ position: "absolute", top: 18, left: 18, width: 92, height: 92, borderRadius: 26, background: "rgba(0,0,0,.28)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12)" }}>
                  {[[14, 14], [50, 14], [14, 50]].map(([x, y], i) => <span key={i} style={{ position: "absolute", left: x, top: y, width: 30, height: 30, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #3a4a5a, #050607 60%)", boxShadow: "0 0 0 3px rgba(255,255,255,.08)" }} />)}
                </div>}
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", alignContent: "center", gap: 14, color: ink }}>
                  {showMark && <span style={{ opacity: .9, color: ink }}><Mark size={kind === "laptop" ? 56 : 48} mono /></span>}
                  {text.trim() && <span style={{ fontFamily: font.f, fontSize: kind === "laptop" ? 28 : 22, letterSpacing: font.id === "mono" ? ".1em" : "-.01em", fontStyle: font.id === "serif" ? "italic" : undefined, textShadow: "0 1px 0 rgba(255,255,255,.15), 0 -1px 0 rgba(0,0,0,.35)" }}>{text}</span>}
                </div>
                {finish.id !== "mat" && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 35%, rgba(255,255,255,.22) 45%, transparent 55%)", mixBlendMode: "overlay" }} />}
              </div>
              {/* face avant */}
              <div style={{ position: "absolute", inset: 0, borderRadius: kind === "phone" ? 44 : kind === "case" ? 60 : 22, background: "#050607", transform: `rotateY(180deg) translateZ(${dims[2] / 2 * .8}px)`, backfaceVisibility: "hidden", boxShadow: "inset 0 0 0 6px #1c1f22" }}>
                <div style={{ position: "absolute", inset: 12, borderRadius: kind === "phone" ? 34 : 14, background: "linear-gradient(160deg, #10231b, #07110d)", display: "grid", placeItems: "center" }}><Mark size={60} /></div>
              </div>
              {/* tranche */}
              <div style={{ position: "absolute", top: 30, bottom: 30, right: -dims[2] / 2 * .8 + 0, width: dims[2] * .8, background: `linear-gradient(90deg, ${color.h}, #000a)`, transform: "rotateY(90deg)", transformOrigin: "left", left: "100%", marginLeft: -dims[2] * .8 }} />
            </motion.div>
          </div>
        </div>

        <div className="stack" style={{ paddingTop: 20 }}>
          <span className="eyebrow">Eden Studio</span>
          <h1 className="h1" style={{ fontSize: "clamp(40px,5vw,72px)" }}>Rendez-le <em>unique</em>.</h1>
          <div className="field"><label htmlFor="sp">Appareil</label>
            <select id="sp" className="select" value={pid} onChange={(e) => setPid(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.name} — {fcfa(p.price)}</option>)}</select></div>
          <div className="field"><label>Coloris · {color.n}</label><div className="row" style={{ gap: 10 }}>{COLORS.map((c) => <button key={c.n} title={c.n} aria-label={c.n} className={`swatch ${color.n === c.n ? "on" : ""}`} style={{ background: c.h }} onClick={() => setColor(c)} />)}</div></div>
          <div className="field"><label>Finition</label><div className="row" style={{ gap: 8 }}>{FINISHES.map((f) => <button key={f.id} className={`chip ${finish.id === f.id ? "on" : ""}`} onClick={() => setFinish(f)}>{f.n}{f.x ? ` +${f.x / 1000}k` : ""}</button>)}</div></div>
          <div className="field"><label>Motif</label><div className="row" style={{ gap: 8 }}>{PATTERNS.map((f) => <button key={f.id} className={`chip ${pattern.id === f.id ? "on" : ""}`} onClick={() => setPattern(f)}>{f.n}</button>)}</div></div>
          <div className="field"><label htmlFor="eng">Gravure laser (+7 500 FCFA)</label><input id="eng" className="input" maxLength={18} placeholder="Votre prénom, initiales, devise…" value={text} onChange={(e) => setText(e.target.value)} /></div>
          <div className="field"><label>Typographie</label><div className="row" style={{ gap: 8 }}>{FONTS.map((f) => <button key={f.id} className={`chip ${font.id === f.id ? "on" : ""}`} style={{ fontFamily: f.f }} onClick={() => setFont(f)}>{f.n}</button>)}</div></div>
          <label className="row small" style={{ cursor: "pointer" }}><input type="checkbox" checked={showMark} onChange={(e) => setShowMark(e.target.checked)} style={{ accentColor: "var(--seve)", width: 18, height: 18 }} /> Ajouter la pomme Eden</label>
          <div className="card pad stack" style={{ marginTop: 8 }}>
            <div className="row between small"><span className="muted">{product.name}</span><span>{fcfa(product.price)}</span></div>
            <div className="row between small"><span className="muted">Personnalisation</span><span>+ {fcfa(extra)}</span></div>
            <div className="line" style={{ margin: "6px 0" }} />
            <div className="row between"><b>Total</b><b className="serif" style={{ fontSize: 30 }}>{fcfa(product.price + extra)}</b></div>
            <div className="row"><button className="btn" onClick={addCart}>Ajouter au panier <span className="arr">→</span></button><button className="btn ghost" onClick={save}>Sauvegarder</button></div>
            {saved && <p className="okmsg small">Création enregistrée · réf. <b>{saved}</b>. Montrez-la en boutique ou retrouvez-la au panier.</p>}
            <p className="muted small">Personnalisation réalisée à Lomé sous 48 h. L&rsquo;aperçu est indicatif : un visuel final vous est envoyé sur WhatsApp avant production.</p>
          </div>
          <Link href={`/produit/${product.slug}`} className="small muted" style={{ textDecoration: "underline" }}>Voir la fiche du {product.name}</Link>
        </div>
      </div>
      <div style={{ height: 100 }} />
      <style>{`@media (max-width: 900px){ [data-studio]{ grid-template-columns: 1fr !important; } [data-studio] .sticky{ position: relative; top: 0 !important; } [data-studio] .sticky > .card{ height: 58vh !important; } }`}</style>
    </div>
  );
}
